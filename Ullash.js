const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const axios = require("axios");
const express = require("express");
const logger = require("./utils/log");
const {
    parseFbState,
    resolveAppStatePath,
    syncAppStateFromEnv,
    syncConfigFromEnv,
    ensureDatabaseModels,
    verifyFacebookSession
} = require("./utils/fbstate");
const { startKeepAlive } = require("./utils/keepalive");
const { getStore } = require("./utils/store");
const { scanCommandInventory } = require("./utils/conflicts");
const { askGemini, generateVoiceReply, formatGeminiError } = require("./utils/gemini");
const { normalizeNetscapeCookies, testYoutubeDownload } = require("./utils/youtube");

const store = getStore();
store.initPostgres().catch(() => {});

///////////////////////////////////////////////////////////
//========= Sync env cookie (FB3STATE) & config =========//
///////////////////////////////////////////////////////////

let appStateStatus = {
    ready: false,
    written: false,
    source: null,
    count: 0,
    targetPath: resolveAppStatePath(__dirname),
    sessionStatus: "uninitialized"
};

try {
    ensureDatabaseModels(__dirname);
    syncConfigFromEnv({ env: process.env, configPath: `${__dirname}/config.json` });
    appStateStatus = syncAppStateFromEnv({ env: process.env, rootDir: __dirname });
    if (appStateStatus.written) {
        logger(`Loaded Facebook cookie from ${appStateStatus.source} (${appStateStatus.count} entries).`, "[ Env Cookie ]");
    } else if (!appStateStatus.ready) {
        logger("FB3STATE environment variable is not set and appstate.json is missing. Dashboard stays online.", "[ Waiting ]");
    }
} catch (err) {
    logger(`Failed to load cookie from environment variable: ${err.message}`, "[ Error ]");
}

const initialInventory = scanCommandInventory();
store.updateRuntimeMeta({
    startedAt: new Date().toISOString(),
    commandsCount: initialInventory.commands.length,
    passiveCount: initialInventory.passiveEvents.length,
    conflictsCount: initialInventory.conflicts.length
});

///////////////////////////////////////////////////////////
//========= Signed Admin Auth Helper (In-Memory) ========//
///////////////////////////////////////////////////////////

const TOKEN_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function signAdminToken() {
    const payload = Buffer.from(
        JSON.stringify({
            role: "admin",
            iat: Date.now(),
            exp: Date.now() + TOKEN_TTL_MS
        }),
        "utf8"
    ).toString("base64url");
    const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
    return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [payloadB64, sigB64] = parts;
    const expectedSig = crypto.createHmac("sha256", TOKEN_SECRET).update(payloadB64).digest("base64url");
    const a = Buffer.from(sigB64, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
        const data = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
        if (!data || typeof data.exp !== "number" || Date.now() > data.exp) return null;
        return data;
    } catch {
        return null;
    }
}

function requireAdmin(req, res, next) {
    const auth = String(req.headers.authorization || "");
    const match = auth.match(/^Bearer\s+(.+)$/i);
    if (!match) {
        return res.status(401).json({ ok: false, error: "Authentication required." });
    }
    const decoded = verifyAdminToken(match[1].trim());
    if (!decoded) {
        return res.status(401).json({ ok: false, error: "Session expired or invalid." });
    }
    req.admin = decoded;
    return next();
}

function readCookieMetadata(filePath) {
    try {
        if (!filePath || !fs.existsSync(filePath)) return [];
        const arr = JSON.parse(fs.readFileSync(filePath, "utf8"));
        if (!Array.isArray(arr)) return [];
        return arr.map((c) => ({
            key: String(c.key || ""),
            domain: String(c.domain || "facebook.com"),
            present: Boolean(c.value && String(c.value).length > 0)
        }));
    } catch {
        return [];
    }
}

function readConfigSafe() {
    try {
        return JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8"));
    } catch {
        return { BOTNAME: "MAMUN_BOT", PREFIX: "/", language: "en", ADMINBOT: [] };
    }
}

///////////////////////////////////////////////////////////
//========= Create website for dashboard/uptime =========//
///////////////////////////////////////////////////////////

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use("/public", express.static(path.join(__dirname, "public")));

const port = process.env.PORT || 3000;
let keepAliveHandle = { getState: () => ({ enabled: false, reason: "initializing" }) };

let activeChild = null;
let workerState = "initializing";
let manualStop = false;
let sessionVerifiedOnce = false;
let nativeAddonsVerified = false;

app.get("/healthz", function (req, res) {
    const botReady = Boolean(
        appStateStatus.ready &&
        appStateStatus.sessionStatus !== "session_expired" &&
        appStateStatus.sessionStatus !== "missing_c_user" &&
        appStateStatus.sessionStatus !== "missing_xs"
    );
    res.status(200).json({
        ok: true,
        botReady,
        workerState,
        cookieSource: appStateStatus.source || (appStateStatus.ready ? "appstate.json" : "none"),
        cookieStatus: appStateStatus.sessionStatus || "unknown",
        persistenceMode: store.getPersistenceMode(),
        keepAlive: keepAliveHandle.getState()
    });
});

app.get("/api/public/status", function (req, res) {
    const cfg = readConfigSafe();
    const inv = scanCommandInventory();
    res.json({
        ok: true,
        botName: cfg.BOTNAME || "Al Mamun khan (@hunterking42)",
        prefix: cfg.PREFIX || "/",
        claimed: store.isAdminClaimed(),
        hasEnvPasscode: store.hasEnvPasscode(),
        workerState,
        cookieStatus: appStateStatus.sessionStatus || "unknown",
        persistenceMode: store.getPersistenceMode(),
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
        commandCount: inv.commands.length,
        conflictCount: inv.conflicts.length
    });
});

app.post("/api/admin/claim", function (req, res) {
    if (store.isAdminClaimed()) {
        return res.status(409).json({
            ok: false,
            error: "Admin passcode is already configured."
        });
    }
    const { passcode } = req.body || {};
    const result = store.claimAdminPasscode(passcode);
    if (!result.ok) {
        return res.status(400).json({
            ok: false,
            error: result.reason === "too_short" ? "Passcode must be at least 6 characters." : "Could not claim admin passcode."
        });
    }
    return res.status(201).json({
        ok: true,
        token: signAdminToken()
    });
});

app.post("/api/admin/login", function (req, res) {
    if (!store.isAdminClaimed()) {
        return res.status(409).json({
            ok: false,
            needsClaim: true,
            error: "Set an admin passcode first."
        });
    }
    const { passcode } = req.body || {};
    if (!store.verifyAdminPasscode(passcode)) {
        return res.status(401).json({
            ok: false,
            error: "Invalid admin passcode."
        });
    }
    return res.json({
        ok: true,
        token: signAdminToken()
    });
});

app.get("/api/admin/overview", requireAdmin, function (req, res) {
    const cfg = readConfigSafe();
    const inv = scanCommandInventory();
    const overrides = store.getAllCommandOverrides();
    const disabledCount = inv.commands.filter((c) => overrides[c.name.toLowerCase()]?.disabled).length;
    const analytics = store.getAnalyticsSummary();
    const schedules = store.listSchedules();
    const threads = store.listThreadConfigs();

    res.json({
        ok: true,
        config: {
            botName: cfg.BOTNAME || "MAMUN_BOT",
            prefix: cfg.PREFIX || "/",
            language: cfg.language || "en",
            adminBot: Array.isArray(cfg.ADMINBOT) ? cfg.ADMINBOT : []
        },
        worker: {
            state: workerState,
            pid: activeChild ? activeChild.pid : null,
            restarts: global.countRestart || 0,
            startedAt: store.getRuntimeMeta().startedAt
        },
        cookie: {
            ready: Boolean(appStateStatus.ready),
            source: appStateStatus.source || (appStateStatus.ready ? "appstate.json" : "none"),
            status: appStateStatus.sessionStatus || "unknown",
            count: appStateStatus.count || readCookieMetadata(appStateStatus.targetPath).length,
            keys: readCookieMetadata(appStateStatus.targetPath),
            duplicateWarning:
                "Run FB3STATE in only one live server at a time; concurrent logins from multiple clouds can cause duplicate replies or session revocation."
        },
        persistenceMode: store.getPersistenceMode(),
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
        youtubeCookie: store.getYoutubeCookieMeta(),
        keepAlive: keepAliveHandle.getState(),
        counts: {
            commands: inv.commands.length,
            disabledCommands: disabledCount,
            passiveEvents: inv.passiveEvents.length,
            conflicts: inv.conflicts.length,
            schedules: schedules.length,
            activeSchedules: schedules.filter((s) => s.enabled).length,
            configuredThreads: threads.length
        },
        analytics
    });
});

app.post("/api/admin/bot/restart", requireAdmin, function (req, res) {
    manualStop = false;
    global.countRestart = 0;
    sessionVerifiedOnce = false;
    if (activeChild && !activeChild.killed) {
        const prev = activeChild;
        activeChild = null;
        prev.once("close", () => {
            startBot("Restarted from Web Admin Console");
        });
        prev.kill("SIGTERM");
    } else {
        startBot("Started from Web Admin Console");
    }
    res.json({ ok: true, state: "restarting" });
});

app.post("/api/admin/bot/stop", requireAdmin, function (req, res) {
    manualStop = true;
    if (activeChild && !activeChild.killed) {
        activeChild.kill("SIGTERM");
        activeChild = null;
    }
    workerState = "stopped";
    res.json({ ok: true, state: workerState });
});

app.post("/api/admin/cookie/test", requireAdmin, async function (req, res) {
    const { rawCookie } = req.body || {};
    if (!rawCookie || typeof rawCookie !== "string") {
        return res.status(400).json({ ok: false, error: "Provide FB3STATE JSON array or cookie string." });
    }
    try {
        const parsed = parseFbState(rawCookie);
        const check = await verifyFacebookSession(parsed);
        return res.json({
            ok: true,
            count: parsed.length,
            valid: check.valid,
            reason: check.reason,
            uid: check.uid || null,
            message: check.message || "Facebook session cookie is valid."
        });
    } catch (err) {
        return res.status(400).json({ ok: false, error: err.message });
    }
});

app.post("/api/admin/cookie/apply", requireAdmin, async function (req, res) {
    const { rawCookie } = req.body || {};
    if (!rawCookie || typeof rawCookie !== "string") {
        return res.status(400).json({ ok: false, error: "Provide FB3STATE JSON array or cookie string." });
    }
    try {
        const parsed = parseFbState(rawCookie);
        const check = await verifyFacebookSession(parsed);
        if (!check.valid) {
            return res.status(400).json({
                ok: false,
                valid: false,
                reason: check.reason,
                error: check.message || "Facebook rejected this cookie."
            });
        }
        const targetPath = resolveAppStatePath(__dirname);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, JSON.stringify(parsed, null, 2), "utf8");

        appStateStatus = {
            ready: true,
            written: true,
            source: "web-console",
            count: parsed.length,
            targetPath,
            sessionStatus: check.reason || "ok"
        };
        manualStop = false;
        global.countRestart = 0;
        sessionVerifiedOnce = true;

        if (activeChild && !activeChild.killed) {
            const prev = activeChild;
            activeChild = null;
            prev.once("close", () => startBot("Cookie hot-swapped from Web Console"));
            prev.kill("SIGTERM");
        } else {
            startBot("Cookie hot-swapped from Web Console");
        }

        return res.json({
            ok: true,
            valid: true,
            uid: check.uid || null,
            count: parsed.length,
            message: "Cookie verified, saved, and bot worker restarted."
        });
    } catch (err) {
        return res.status(400).json({ ok: false, error: err.message });
    }
});

app.post("/api/admin/youtube-cookie/test", requireAdmin, async function (req, res) {
    const { rawCookie, testUrl } = req.body || {};
    const url = typeof testUrl === "string" && testUrl.trim() ? testUrl.trim() : "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
    try {
        const parsedUrl = new URL(url);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({ ok: false, error: "Only http/https YouTube URLs are supported." });
        }
        const host = parsedUrl.hostname.toLowerCase();
        if (!host.endsWith("youtube.com") && host !== "youtu.be") {
            return res.status(400).json({ ok: false, error: "Test URL must be a youtube.com or youtu.be link." });
        }
    } catch {
        return res.status(400).json({ ok: false, error: "Invalid YouTube test URL." });
    }
    try {
        const result = await testYoutubeDownload({ url, rawCookie: typeof rawCookie === "string" ? rawCookie : null });
        return res.json(result);
    } catch (err) {
        return res.status(400).json({ ok: false, error: err.message });
    }
});

app.post("/api/admin/youtube-cookie/apply", requireAdmin, function (req, res) {
    const { rawCookie } = req.body || {};
    if (!rawCookie || typeof rawCookie !== "string") {
        return res.status(400).json({ ok: false, error: "Provide Netscape cookies.txt or browser JSON cookie array." });
    }
    try {
        const norm = normalizeNetscapeCookies(rawCookie);
        const meta = store.setYoutubeCookies(norm.netscapeText, norm.count, "web-console");
        return res.json({
            ok: true,
            youtubeCookie: meta,
            message: `Saved ${meta.count} YouTube cookie entries securely on server.`
        });
    } catch (err) {
        return res.status(400).json({ ok: false, error: err.message });
    }
});

app.delete("/api/admin/youtube-cookie", requireAdmin, function (req, res) {
    const meta = store.clearYoutubeCookies();
    return res.json({ ok: true, youtubeCookie: meta, message: "Cleared stored dashboard YouTube cookies." });
});

app.get("/api/admin/commands", requireAdmin, function (req, res) {
    const inv = scanCommandInventory();
    const overrides = store.getAllCommandOverrides();
    const commands = inv.commands.map((c) => {
        const ov = overrides[c.name.toLowerCase()] || { disabled: false, passiveEnabled: true };
        return {
            ...c,
            disabled: Boolean(ov.disabled),
            passiveEnabled: ov.passiveEnabled !== false
        };
    });
    res.json({
        ok: true,
        commands,
        conflicts: inv.conflicts
    });
});

app.patch("/api/admin/commands/:name", requireAdmin, function (req, res) {
    const name = String(req.params.name || "").trim();
    if (!name) return res.status(400).json({ ok: false, error: "Invalid command name." });
    const { disabled, passiveEnabled } = req.body || {};
    const updated = store.setCommandOverride(name, {
        disabled: typeof disabled === "boolean" ? disabled : undefined,
        passiveEnabled: typeof passiveEnabled === "boolean" ? passiveEnabled : undefined
    });
    res.json({ ok: true, name, override: updated });
});

app.get("/api/admin/threads", requireAdmin, function (req, res) {
    const map = new Map();
    for (const cfg of store.listThreadConfigs()) {
        map.set(cfg.threadID, {
            ...cfg,
            threadName: `Group ${cfg.threadID}`,
            warnings: store.listThreadWarnings(cfg.threadID)
        });
    }

    try {
        const dbSnapshotPath = path.join(__dirname, "Horizon_Database", "bot_store.json");
        if (fs.existsSync(dbSnapshotPath)) {
            const snap = JSON.parse(fs.readFileSync(dbSnapshotPath, "utf8"));
            if (Array.isArray(snap.Threads)) {
                for (const t of snap.Threads) {
                    const tid = String(t.threadID || "");
                    if (!tid) continue;
                    const base = map.get(tid) || {
                        ...store.getThreadConfig(tid),
                        warnings: store.listThreadWarnings(tid)
                    };
                    base.threadName = (t.threadInfo && t.threadInfo.threadName) || base.threadName || `Group ${tid}`;
                    map.set(tid, base);
                }
            }
        }
    } catch {
        // ignore snapshot read errors
    }

    res.json({ ok: true, threads: Array.from(map.values()) });
});

app.put("/api/admin/threads/:threadID", requireAdmin, function (req, res) {
    const tid = String(req.params.threadID || "").trim();
    if (!tid) return res.status(400).json({ ok: false, error: "threadID is required." });
    const body = req.body || {};
    const patch = {};
    if (["auto", "bn", "en"].includes(body.lang)) patch.lang = body.lang;
    if (typeof body.aiEnabled === "boolean") patch.aiEnabled = body.aiEnabled;
    if (body.shield && typeof body.shield === "object") patch.shield = body.shield;
    if (body.flood && typeof body.flood === "object") patch.flood = body.flood;
    if (body.welcome && typeof body.welcome === "object") patch.welcome = body.welcome;
    const updated = store.updateThreadConfig(tid, patch);
    res.json({ ok: true, thread: updated });
});

app.delete("/api/admin/threads/:threadID/warnings/:userID", requireAdmin, function (req, res) {
    const tid = String(req.params.threadID || "").trim();
    const uid = String(req.params.userID || "").trim();
    store.clearWarnings(tid, uid);
    res.json({ ok: true });
});

app.get("/api/admin/schedules", requireAdmin, function (req, res) {
    res.json({ ok: true, schedules: store.listSchedules() });
});

app.post("/api/admin/schedules", requireAdmin, function (req, res) {
    const { threadID, title, type, cronExpr, runAt, city, messageBn, messageEn } = req.body || {};
    if (!threadID || (!messageBn && !messageEn && type !== "prayer")) {
        return res.status(400).json({ ok: false, error: "threadID and a message are required." });
    }
    const created = store.addSchedule({
        threadID,
        title: title || "Scheduled Broadcast",
        type: type || "cron",
        cronExpr: cronExpr || (type === "cron" ? "0 8 * * *" : null),
        runAt: runAt || null,
        city: city || "Dhaka",
        messageBn: messageBn || "নামাজের সময় হয়েছে / রিমাইন্ডার",
        messageEn: messageEn || "Scheduled group reminder",
        createdBy: "web-console"
    });
    res.status(201).json({ ok: true, schedule: created });
});

app.patch("/api/admin/schedules/:id", requireAdmin, function (req, res) {
    const updated = store.updateSchedule(req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ ok: false, error: "Schedule not found." });
    res.json({ ok: true, schedule: updated });
});

app.delete("/api/admin/schedules/:id", requireAdmin, function (req, res) {
    const deleted = store.deleteSchedule(req.params.id);
    if (!deleted) return res.status(404).json({ ok: false, error: "Schedule not found." });
    res.json({ ok: true });
});

app.patch("/api/admin/config", requireAdmin, function (req, res) {
    try {
        const cfgPath = path.join(__dirname, "config.json");
        const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
        const { botName, prefix, language } = req.body || {};
        if (typeof botName === "string" && botName.trim()) cfg.BOTNAME = botName.trim().slice(0, 80);
        if (typeof prefix === "string" && prefix.trim()) cfg.PREFIX = prefix.trim().slice(0, 5);
        if (["en", "bn"].includes(language)) cfg.language = language;
        fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 4), "utf8");
        res.json({
            ok: true,
            config: {
                botName: cfg.BOTNAME,
                prefix: cfg.PREFIX,
                language: cfg.language
            }
        });
    } catch (err) {
        res.status(500).json({ ok: false, error: err.message });
    }
});

app.post("/api/admin/ai-test", requireAdmin, async function (req, res) {
    const { prompt, langMode } = req.body || {};
    if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ ok: false, error: "Prompt text is required." });
    }
    try {
        const text = await askGemini({
            prompt: prompt.slice(0, 1000),
            threadId: "admin-sandbox",
            langMode: ["bn", "en", "auto"].includes(langMode) ? langMode : "auto"
        });
        return res.json({ ok: true, text });
    } catch (err) {
        return res.status(400).json({ ok: false, error: formatGeminiError(err) });
    }
});

app.post("/api/admin/tts-test", requireAdmin, async function (req, res) {
    const { text, voiceName } = req.body || {};
    if (!text || typeof text !== "string") {
        return res.status(400).json({ ok: false, error: "Text is required for TTS." });
    }
    try {
        const wavBuffer = await generateVoiceReply({
            text: text.slice(0, 400),
            voiceName: voiceName || "Kore"
        });
        return res.json({
            ok: true,
            mimeType: "audio/wav",
            audioBase64: wavBuffer.toString("base64")
        });
    } catch (err) {
        return res.status(400).json({ ok: false, error: formatGeminiError(err) });
    }
});

// Serve the index.html file
app.get("/", function (req, res) {
    res.sendFile(path.join(__dirname, "/index.html"));
});

// Start the server and add error handling
app.listen(port, "0.0.0.0", () => {
    logger(`Server is running on port ${port}...`, "[ Starting ]");
    keepAliveHandle = startKeepAlive({ env: process.env, logger });
}).on("error", (err) => {
    if (err.code === "EACCES") {
        logger(`Permission denied. Cannot bind to port ${port}.`, "[ Error ]");
    } else {
        logger(`Server error: ${err.message}`, "[ Error ]");
    }
});

/////////////////////////////////////////////////////////
//========= Create start bot and make it loop =========//
/////////////////////////////////////////////////////////

global.countRestart = global.countRestart || 0;

function findMismatchedNativeAddons() {
    const broken = [];
    try {
        const BetterDB = require("better-sqlite3");
        const db = new BetterDB(":memory:");
        db.close();
    } catch (err) {
        if (
            err &&
            (err.code === "ERR_DLOPEN_FAILED" ||
                String(err.message || "").includes("NODE_MODULE_VERSION"))
        ) {
            broken.push("better-sqlite3");
        }
    }
    try {
        require("canvas");
    } catch (err) {
        if (
            err &&
            (err.code === "ERR_DLOPEN_FAILED" ||
                String(err.message || "").includes("NODE_MODULE_VERSION"))
        ) {
            broken.push("canvas");
        }
    }
    return broken;
}

async function startBot(message) {
    if (manualStop) {
        workerState = "stopped";
        return;
    }

    if (!appStateStatus.ready) {
        workerState = "waiting_cookie";
        return;
    }

    if (!nativeAddonsVerified) {
        nativeAddonsVerified = true;
        const brokenAddons = findMismatchedNativeAddons();
        if (brokenAddons.length > 0) {
            logger(
                `Native addon ABI mismatch detected for [${brokenAddons.join(", ")}] on Node ${process.version}. Rebuilding...`,
                "[ Native Rebuild ]"
            );
            const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
            const rebuild = spawn(npmCmd, ["rebuild", ...brokenAddons], {
                cwd: __dirname,
                stdio: "inherit",
                env: process.env
            });
            rebuild.on("close", (code) => {
                if (code !== 0) {
                    logger(`Automatic rebuild exited with code ${code}.`, "[ Warn ]");
                } else {
                    logger(`Rebuilt [${brokenAddons.join(", ")}] for Node ${process.version}.`, "[ Native Rebuild ]");
                }
                startBot(message);
            });
            rebuild.on("error", (err) => {
                logger(`Automatic rebuild error: ${err.message}`, "[ Warn ]");
                startBot(message);
            });
            return;
        }
    }

    if (!sessionVerifiedOnce) {
        sessionVerifiedOnce = true;
        const sessionCheck = await verifyFacebookSession(appStateStatus.targetPath);
        appStateStatus.sessionStatus = sessionCheck.reason || (sessionCheck.valid ? "ok" : "invalid");
        if (!sessionCheck.valid) {
            workerState = "waiting_cookie";
            logger(
                `${sessionCheck.message} Dashboard stays online while waiting for a fresh FB3STATE cookie.`,
                "[ Waiting ]"
            );
            return;
        }
    }

    if (message) logger(message, "[ Starting ]");
    workerState = "running";

    const child = spawn("node", ["--trace-warnings", "--async-stack-traces", "Cyber.js"], {
        cwd: __dirname,
        stdio: "inherit"
    });
    activeChild = child;

    child.on("close", (codeExit) => {
        if (activeChild === child) {
            activeChild = null;
        }
        if (manualStop) {
            workerState = "stopped";
            return;
        }
        if (codeExit !== 0 && global.countRestart < 5) {
            global.countRestart += 1;
            workerState = "restarting";
            logger(`Bot exited with code ${codeExit}. Restarting... (${global.countRestart}/5)`, "[ Restarting ]");
            startBot();
        } else {
            workerState = "stopped";
            logger(`Bot stopped after ${global.countRestart} restarts.`, "[ Stopped ]");
        }
    });

    child.on("error", (error) => {
        workerState = "error";
        logger(`An error occurred: ${JSON.stringify(error)}`, "[ Error ]");
    });
}

////////////////////////////////////////////////
//========= Check update from Github =========//
////////////////////////////////////////////////

axios.get("https://raw.githubusercontent.com/love-mamun/MAMU/main/package.json")
    .then((res) => {
        logger("Al Mamun khan (@hunterking42)", "[ NAME ]");
        logger(`Version: ${res.data.version}`, "[ VERSION ]");
        logger("FB: https://www.facebook.com/hunterking42", "[ OWNER ]");
    })
    .catch((err) => {
        logger(`Failed to fetch update info: ${err.message}`, "[ Update Error ]");
    });

// Start the bot
startBot();
