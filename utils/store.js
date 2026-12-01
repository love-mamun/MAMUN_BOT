const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DEFAULT_STATE_PATH = path.join(process.cwd(), "Horizon_Database", "upgrade_state.json");

function createEmptyState() {
  return {
    version: 1,
    adminAuth: {
      passwordHash: null,
      passwordSalt: null,
      claimedAt: null
    },
    commandOverrides: {},
    threadSettings: {},
    warnings: {},
    schedules: [],
    analytics: {
      daily: {}
    },
    runtimeMeta: {
      startedAt: null,
      workerStatus: "initializing",
      botUid: null,
      commands: [],
      passiveEvents: [],
      conflicts: [],
      lastCookieCheck: null
    },
    youtubeCookies: {
      rawNetscape: "",
      entryCount: 0,
      source: "none",
      updatedAt: null
    },
    offlineProfiles: {}
  };
}

function getDefaultThreadConfig(threadID) {
  return {
    threadID: String(threadID),
    lang: "auto",
    aiEnabled: true,
    shield: {
      enabled: true,
      antiLink: false,
      aiModeration: false,
      maxWarnings: 3,
      linkWhitelist: ["facebook.com", "youtube.com", "youtu.be", "github.com"]
    },
    flood: {
      enabled: true,
      maxMessages: 8,
      windowSec: 15
    },
    welcome: {
      enabled: false,
      messageBn: "স্বাগতম {name}! গ্রুপের নিয়ম মেনে চলুন এবং /help2 লিখে কমান্ড দেখুন।",
      messageEn: "Welcome {name}! Please follow the group rules and type /help2 for commands."
    }
  };
}

function clone(val) {
  return JSON.parse(JSON.stringify(val));
}

function mergeDeep(target, source) {
  if (!source || typeof source !== "object" || Array.isArray(source)) return target;
  for (const key of Object.keys(source)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    const val = source[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      if (!target[key] || typeof target[key] !== "object") target[key] = {};
      mergeDeep(target[key], val);
    } else if (val !== undefined) {
      target[key] = clone(val);
    }
  }
  return target;
}

function todayKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  return `${map.year}-${map.month}-${map.day}`;
}

class UpgradeStore {
  constructor(filePath = DEFAULT_STATE_PATH, { databaseUrl = process.env.DATABASE_URL } = {}) {
    this.filePath = filePath;
    this.databaseUrl = databaseUrl || "";
    this.pgPool = null;
    this.pgReady = false;
    this.lastLoadedMtimeMs = 0;
    this.state = createEmptyState();
    this._loadSync();
  }

  _loadSync() {
    try {
      if (fs.existsSync(this.filePath)) {
        const stat = fs.statSync(this.filePath);
        if (stat.mtimeMs !== this.lastLoadedMtimeMs) {
          const raw = fs.readFileSync(this.filePath, "utf8").trim();
          if (raw) {
            const parsed = JSON.parse(raw);
            this.state = mergeDeep(createEmptyState(), parsed);
            this.lastLoadedMtimeMs = stat.mtimeMs;
          }
        }
      }
    } catch {
      // Preserve in-memory state if transient read hits a partial state
    }
  }

  refreshFromDisk() {
    this._loadSync();
    return this.state;
  }

  _saveSync() {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${this.filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.state, null, 2), "utf8");
    fs.renameSync(tmpPath, this.filePath);
    try {
      this.lastLoadedMtimeMs = fs.statSync(this.filePath).mtimeMs;
    } catch {
      this.lastLoadedMtimeMs = Date.now();
    }
    this._syncToPostgres().catch(() => {});
  }

  async initPostgres() {
    if (!this.databaseUrl || this.pgPool) return this.pgReady;
    try {
      const { Pool } = require("pg");
      const useSsl = !/localhost|127\.0\.0\.1/i.test(this.databaseUrl);
      this.pgPool = new Pool({
        connectionString: this.databaseUrl,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
        max: 5
      });
      await this.pgPool.query(
        "CREATE TABLE IF NOT EXISTS mamun_bot_kv (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW())"
      );
      const res = await this.pgPool.query("SELECT value FROM mamun_bot_kv WHERE key = $1", ["upgrade_state"]);
      if (res.rows && res.rows[0] && res.rows[0].value) {
        this.state = mergeDeep(createEmptyState(), res.rows[0].value);
        const dir = path.dirname(this.filePath);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2), "utf8");
        this.lastLoadedMtimeMs = fs.statSync(this.filePath).mtimeMs;
      } else {
        await this._syncToPostgres();
      }
      this.pgReady = true;
    } catch {
      this.pgReady = false;
    }
    return this.pgReady;
  }

  async _syncToPostgres() {
    if (!this.pgPool || !this.pgReady) return;
    await this.pgPool.query(
      "INSERT INTO mamun_bot_kv (key, value, updated_at) VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()",
      ["upgrade_state", JSON.stringify(this.state)]
    );
  }

  getPersistenceMode() {
    if (this.pgReady) return "postgresql";
    if (this.databaseUrl) return "postgresql-pending";
    return "local-snapshot";
  }

  // ---- Admin Auth (Passcode or First-Run Claim) ----
  hasEnvPasscode() {
    return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  }

  isAdminClaimed() {
    this.refreshFromDisk();
    return this.hasEnvPasscode() || Boolean(this.state.adminAuth && this.state.adminAuth.passwordHash);
  }

  claimAdminPasscode(password) {
    this.refreshFromDisk();
    if (this.isAdminClaimed()) {
      return { ok: false, reason: "already_claimed" };
    }
    const clean = String(password || "");
    if (clean.length < 6) {
      return { ok: false, reason: "too_short" };
    }
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(clean, salt, 64).toString("hex");
    this.state.adminAuth = {
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString()
    };
    this._saveSync();
    return { ok: true };
  }

  verifyAdminPasscode(input) {
    const candidate = String(input || "");
    if (!candidate) return false;

    if (this.hasEnvPasscode()) {
      const expected = Buffer.from(process.env.ADMIN_PASSCODE.trim(), "utf8");
      const actual = Buffer.from(candidate, "utf8");
      if (expected.length !== actual.length) return false;
      return crypto.timingSafeEqual(expected, actual);
    }

    this.refreshFromDisk();
    const { passwordHash, passwordSalt } = this.state.adminAuth || {};
    if (!passwordHash || !passwordSalt) return false;
    const derived = crypto.scryptSync(candidate, passwordSalt, 64);
    const expected = Buffer.from(passwordHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  // ---- Command & Passive Event Overrides ----
  getCommandOverride(name) {
    this.refreshFromDisk();
    const key = String(name || "").toLowerCase();
    return this.state.commandOverrides[key] || { disabled: false, passiveEnabled: true };
  }

  isCommandDisabled(name) {
    return Boolean(this.getCommandOverride(name).disabled);
  }

  isPassiveDisabled(name) {
    const ov = this.getCommandOverride(name);
    return ov.disabled === true || ov.passiveEnabled === false;
  }

  setCommandOverride(name, patch = {}) {
    this.refreshFromDisk();
    const key = String(name || "").toLowerCase();
    if (!key) return null;
    const prev = this.state.commandOverrides[key] || { disabled: false, passiveEnabled: true };
    const next = {
      disabled: typeof patch.disabled === "boolean" ? patch.disabled : prev.disabled,
      passiveEnabled: typeof patch.passiveEnabled === "boolean" ? patch.passiveEnabled : prev.passiveEnabled,
      updatedAt: new Date().toISOString()
    };
    this.state.commandOverrides[key] = next;
    this._saveSync();
    return next;
  }

  getAllCommandOverrides() {
    this.refreshFromDisk();
    return clone(this.state.commandOverrides);
  }

  // ---- Thread Moderation / Welcome / AI Settings ----
  getThreadConfig(threadID) {
    this.refreshFromDisk();
    const tid = String(threadID);
    const base = getDefaultThreadConfig(tid);
    const saved = this.state.threadSettings[tid];
    return saved ? mergeDeep(base, saved) : base;
  }

  updateThreadConfig(threadID, patch = {}) {
    this.refreshFromDisk();
    const tid = String(threadID);
    const current = this.getThreadConfig(tid);
    const updated = mergeDeep(current, patch);
    updated.threadID = tid;
    updated.updatedAt = new Date().toISOString();
    this.state.threadSettings[tid] = updated;
    this._saveSync();
    return clone(updated);
  }

  listThreadConfigs() {
    this.refreshFromDisk();
    return Object.keys(this.state.threadSettings).map((tid) => this.getThreadConfig(tid));
  }

  // ---- Moderation Warnings ----
  getWarnings(threadID, userID) {
    this.refreshFromDisk();
    const key = `${String(threadID)}:${String(userID)}`;
    return clone(this.state.warnings[key] || { count: 0, history: [] });
  }

  addWarning(threadID, userID, reason) {
    this.refreshFromDisk();
    const key = `${String(threadID)}:${String(userID)}`;
    const entry = this.state.warnings[key] || { count: 0, history: [] };
    entry.count += 1;
    entry.history = [
      { reason: String(reason || "Policy violation"), at: new Date().toISOString() },
      ...(entry.history || [])
    ].slice(0, 10);
    this.state.warnings[key] = entry;
    this._saveSync();
    return clone(entry);
  }

  clearWarnings(threadID, userID) {
    this.refreshFromDisk();
    const key = `${String(threadID)}:${String(userID)}`;
    delete this.state.warnings[key];
    this._saveSync();
    return true;
  }

  listThreadWarnings(threadID) {
    this.refreshFromDisk();
    const prefix = `${String(threadID)}:`;
    const list = [];
    for (const [k, val] of Object.entries(this.state.warnings)) {
      if (k.startsWith(prefix)) {
        list.push({ userID: k.slice(prefix.length), ...clone(val) });
      }
    }
    return list;
  }

  // ---- Scheduled Reminders / Broadcasts ----
  listSchedules(threadID = null) {
    this.refreshFromDisk();
    const items = Array.isArray(this.state.schedules) ? this.state.schedules : [];
    const filtered = threadID ? items.filter((s) => String(s.threadID) === String(threadID)) : items;
    return clone(filtered);
  }

  addSchedule(job) {
    this.refreshFromDisk();
    const item = {
      id: job.id || crypto.randomBytes(4).toString("hex"),
      threadID: String(job.threadID),
      title: String(job.title || "Group Reminder").slice(0, 80),
      type: ["once", "cron", "prayer"].includes(job.type) ? job.type : "once",
      cronExpr: job.cronExpr ? String(job.cronExpr).trim() : null,
      runAt: job.runAt ? String(job.runAt) : null,
      city: job.city ? String(job.city).trim() : "Dhaka",
      messageBn: String(job.messageBn || job.messageEn || "").slice(0, 1000),
      messageEn: String(job.messageEn || job.messageBn || "").slice(0, 1000),
      enabled: job.enabled !== false,
      lastRunAt: null,
      createdBy: String(job.createdBy || "admin"),
      createdAt: new Date().toISOString()
    };
    this.state.schedules.push(item);
    this._saveSync();
    return clone(item);
  }

  updateSchedule(id, patch = {}) {
    this.refreshFromDisk();
    const idx = this.state.schedules.findIndex((s) => s.id === String(id));
    if (idx === -1) return null;
    const prev = this.state.schedules[idx];
    const next = {
      ...prev,
      title: patch.title !== undefined ? String(patch.title).slice(0, 80) : prev.title,
      cronExpr: patch.cronExpr !== undefined ? (patch.cronExpr ? String(patch.cronExpr).trim() : null) : prev.cronExpr,
      runAt: patch.runAt !== undefined ? patch.runAt : prev.runAt,
      city: patch.city !== undefined ? String(patch.city).trim() : prev.city,
      messageBn: patch.messageBn !== undefined ? String(patch.messageBn).slice(0, 1000) : prev.messageBn,
      messageEn: patch.messageEn !== undefined ? String(patch.messageEn).slice(0, 1000) : prev.messageEn,
      enabled: typeof patch.enabled === "boolean" ? patch.enabled : prev.enabled,
      lastRunAt: patch.lastRunAt !== undefined ? patch.lastRunAt : prev.lastRunAt
    };
    this.state.schedules[idx] = next;
    this._saveSync();
    return clone(next);
  }

  deleteSchedule(id) {
    this.refreshFromDisk();
    const before = this.state.schedules.length;
    this.state.schedules = this.state.schedules.filter((s) => s.id !== String(id));
    if (this.state.schedules.length === before) return false;
    this._saveSync();
    return true;
  }

  // ---- Analytics ----
  recordAnalytics({ type = "message", threadID, senderID, senderName, commandName } = {}) {
    this.refreshFromDisk();
    const day = todayKey();
    if (!this.state.analytics.daily[day]) {
      this.state.analytics.daily[day] = {
        messages: 0,
        commands: 0,
        threads: {},
        users: {},
        topCommands: {}
      };
    }
    const bucket = this.state.analytics.daily[day];
    const tid = threadID ? String(threadID) : null;
    const uid = senderID ? String(senderID) : null;

    if (type === "command") {
      bucket.commands += 1;
      if (commandName) {
        const cKey = String(commandName).toLowerCase();
        bucket.topCommands[cKey] = (bucket.topCommands[cKey] || 0) + 1;
      }
    } else {
      bucket.messages += 1;
      if (tid) bucket.threads[tid] = (bucket.threads[tid] || 0) + 1;
      if (uid) {
        const existing = bucket.users[uid] || { name: senderName || `User ${uid.slice(-4)}`, count: 0 };
        if (senderName) existing.name = senderName;
        existing.count += 1;
        bucket.users[uid] = existing;
      }
    }

    // Keep last 14 days
    const keys = Object.keys(this.state.analytics.daily).sort();
    while (keys.length > 14) {
      const oldest = keys.shift();
      delete this.state.analytics.daily[oldest];
    }
    this._saveSync();
  }

  getAnalyticsSummary(threadID = null) {
    this.refreshFromDisk();
    const daily = this.state.analytics.daily || {};
    const days = Object.keys(daily).sort();
    const today = todayKey();
    const todayBucket = daily[today] || { messages: 0, commands: 0, threads: {}, users: {}, topCommands: {} };

    const series = days.slice(-7).map((d) => ({
      date: d,
      messages: threadID ? (daily[d].threads?.[String(threadID)] || 0) : (daily[d].messages || 0),
      commands: daily[d].commands || 0
    }));

    const topUsers = Object.entries(todayBucket.users || {})
      .map(([uid, info]) => ({ uid, name: info.name, count: info.count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const topCommands = Object.entries(todayBucket.topCommands || {})
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      today,
      messagesToday: threadID ? (todayBucket.threads?.[String(threadID)] || 0) : (todayBucket.messages || 0),
      commandsToday: todayBucket.commands || 0,
      activeThreadsToday: Object.keys(todayBucket.threads || {}).length,
      series,
      topUsers,
      topCommands
    };
  }

  // ---- Runtime Metadata (Synced between Worker & Server) ----
  updateRuntimeMeta(patch = {}) {
    this.refreshFromDisk();
    this.state.runtimeMeta = {
      ...this.state.runtimeMeta,
      ...patch
    };
    this._saveSync();
    return clone(this.state.runtimeMeta);
  }

  getRuntimeMeta() {
    this.refreshFromDisk();
    return clone(this.state.runtimeMeta);
  }

  // ---- YouTube Cookie Storage (Server-Side Only) ----
  getYoutubeCookieText() {
    if (process.env.YOUTUBE_COOKIES && process.env.YOUTUBE_COOKIES.trim()) {
      return process.env.YOUTUBE_COOKIES.trim();
    }
    this.refreshFromDisk();
    return String((this.state.youtubeCookies && this.state.youtubeCookies.rawNetscape) || "").trim();
  }

  getYoutubeCookieMeta() {
    if (process.env.YOUTUBE_COOKIES && process.env.YOUTUBE_COOKIES.trim()) {
      const text = process.env.YOUTUBE_COOKIES.trim();
      const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#")).length;
      return {
        configured: true,
        source: "env",
        count: lines || 1,
        updatedAt: null
      };
    }
    this.refreshFromDisk();
    const yt = this.state.youtubeCookies || {};
    return {
      configured: Boolean(yt.rawNetscape && yt.rawNetscape.trim()),
      source: yt.source || "none",
      count: Number(yt.entryCount || 0),
      updatedAt: yt.updatedAt || null
    };
  }

  setYoutubeCookies(rawNetscape, entryCount = 0, source = "web-console") {
    this.refreshFromDisk();
    const clean = String(rawNetscape || "").trim();
    const computedCount =
      entryCount || clean.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#")).length;
    this.state.youtubeCookies = {
      rawNetscape: clean,
      entryCount: computedCount,
      source: clean ? source : "none",
      updatedAt: clean ? new Date().toISOString() : null
    };
    this._saveSync();
    return this.getYoutubeCookieMeta();
  }

  clearYoutubeCookies() {
    this.refreshFromDisk();
    this.state.youtubeCookies = {
      rawNetscape: "",
      entryCount: 0,
      source: "none",
      updatedAt: null
    };
    this._saveSync();
    return this.getYoutubeCookieMeta();
  }

  // ---- Offline Profiles (Economy, Tasbih, Streaks, Badges, Squads) ----
  getOfflineProfile(userID) {
    this.refreshFromDisk();
    const uid = String(userID || "").trim();
    const base = {
      uid,
      bank: 0,
      xp: 0,
      streak: 0,
      lastStreakDay: null,
      lastWeeklyAt: 0,
      lastVaultAt: 0,
      lastGiftDay: null,
      tasbih: 0,
      istighfar: 0,
      badges: [],
      equippedBadge: null,
      pet: { name: "Buddy", hunger: 80, mood: 80, level: 1 },
      squad: null,
      questsDone: {},
      achievements: [],
      gamesWon: 0
    };
    const saved = (this.state.offlineProfiles && this.state.offlineProfiles[uid]) || null;
    return saved ? mergeDeep(base, saved) : base;
  }

  updateOfflineProfile(userID, updater) {
    this.refreshFromDisk();
    const uid = String(userID || "").trim();
    if (!uid) return null;
    const current = this.getOfflineProfile(uid);
    const next = typeof updater === "function" ? updater(clone(current)) : mergeDeep(current, updater);
    if (!this.state.offlineProfiles) this.state.offlineProfiles = {};
    this.state.offlineProfiles[uid] = next;
    this._saveSync();
    return clone(next);
  }

  listOfflineProfiles() {
    this.refreshFromDisk();
    const map = this.state.offlineProfiles || {};
    return Object.keys(map).map((uid) => this.getOfflineProfile(uid));
  }
}

let sharedStore = null;
function getStore(filePath) {
  if (!sharedStore || (filePath && sharedStore.filePath !== filePath)) {
    sharedStore = new UpgradeStore(filePath || DEFAULT_STATE_PATH);
  }
  return sharedStore;
}

module.exports = {
  UpgradeStore,
  getStore,
  getDefaultThreadConfig,
  todayKey
};
