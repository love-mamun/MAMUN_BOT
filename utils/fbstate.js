const fs = require("fs");
const path = require("path");

const ENV_COOKIE_KEYS = [
  "FB3STATE",
  "FBSTATE",
  "FB_APPSTATE",
  "APPSTATE",
  "APPSTATE_JSON",
  "FB_COOKIE",
  "COOKIE"
];

function normalizeCookieItem(item, nowIso) {
  if (!item || typeof item !== "object") return null;
  const key = String(item.key || item.name || "").trim();
  const value = item.value !== undefined && item.value !== null ? String(item.value) : "";
  if (!key) return null;

  return {
    key,
    value,
    domain: item.domain || "facebook.com",
    path: item.path || "/",
    hostOnly: typeof item.hostOnly === "boolean" ? item.hostOnly : false,
    creation: item.creation || nowIso,
    lastAccessed: item.lastAccessed || nowIso
  };
}

function parseRawCookieString(raw, nowIso) {
  const cookies = [];
  const parts = raw
    .split(/[;\r\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  for (const part of parts) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    if (!key) continue;
    cookies.push({
      key,
      value,
      domain: "facebook.com",
      path: "/",
      hostOnly: false,
      creation: nowIso,
      lastAccessed: nowIso
    });
  }
  return cookies;
}

function tryDecodeBase64Json(raw) {
  if (!/^[A-Za-z0-9+/=\s]+$/.test(raw)) return null;
  try {
    const decoded = Buffer.from(raw.replace(/\s+/g, ""), "base64").toString("utf8").trim();
    if (decoded.startsWith("[") || decoded.startsWith("{")) {
      return decoded;
    }
  } catch {
    return null;
  }
  return null;
}

function parseFbState(rawInput, nowIso = new Date().toISOString()) {
  if (typeof rawInput !== "string") {
    throw new Error("Cookie input must be a string");
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Cookie environment variable is empty");
  }

  let candidate = trimmed;
  if (!candidate.startsWith("[") && !candidate.startsWith("{")) {
    const decoded = tryDecodeBase64Json(candidate);
    if (decoded) candidate = decoded;
  }

  if (candidate.startsWith("[")) {
    const parsed = JSON.parse(candidate);
    if (!Array.isArray(parsed)) {
      throw new Error("AppState JSON must be an array");
    }
    const normalized = parsed
      .map((item) => normalizeCookieItem(item, nowIso))
      .filter(Boolean);
    if (normalized.length === 0) {
      throw new Error("AppState JSON array contains no valid cookies");
    }
    return normalized;
  }

  if (candidate.startsWith("{")) {
    const obj = JSON.parse(candidate);
    if (Array.isArray(obj.cookies)) {
      return parseFbState(JSON.stringify(obj.cookies), nowIso);
    }
    const single = normalizeCookieItem(obj, nowIso);
    if (single) return [single];
    throw new Error("Unsupported AppState JSON object format");
  }

  const fromString = parseRawCookieString(trimmed, nowIso);
  if (fromString.length === 0) {
    throw new Error("Could not parse Facebook cookies from environment variable");
  }
  return fromString;
}

function resolveAppStatePath(rootDir = process.cwd(), configPath = path.join(rootDir, "config.json")) {
  let relPath = "appstate.json";
  try {
    if (fs.existsSync(configPath)) {
      const cfg = JSON.parse(fs.readFileSync(configPath, "utf8"));
      if (cfg && typeof cfg.APPSTATEPATH === "string" && cfg.APPSTATEPATH.trim()) {
        relPath = cfg.APPSTATEPATH.trim();
      }
    }
  } catch {
    // Keep default appstate.json path if config.json is unreadable
  }
  return path.resolve(rootDir, relPath);
}

function hasValidAppStateFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    const raw = fs.readFileSync(filePath, "utf8").trim();
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0;
  } catch {
    return false;
  }
}

function syncAppStateFromEnv({ env = process.env, rootDir = process.cwd(), configPath = path.join(rootDir, "config.json") } = {}) {
  const targetPath = resolveAppStatePath(rootDir, configPath);

  for (const key of ENV_COOKIE_KEYS) {
    const val = env && typeof env[key] === "string" ? env[key].trim() : "";
    if (!val) continue;

    const cookies = parseFbState(val);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, JSON.stringify(cookies, null, 2), "utf8");
    return {
      written: true,
      ready: true,
      source: key,
      count: cookies.length,
      targetPath
    };
  }

  return {
    written: false,
    ready: hasValidAppStateFile(targetPath),
    source: null,
    count: 0,
    targetPath
  };
}

function parseUidList(rawValue) {
  const trimmed = String(rawValue || "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((x) => String(x).trim()).filter(Boolean);
      }
    } catch {
      return null;
    }
  }
  return trimmed.split(/[\s,]+/).map((x) => x.trim()).filter(Boolean);
}

function syncConfigFromEnv({ env = process.env, configPath = path.join(process.cwd(), "config.json") } = {}) {
  if (!fs.existsSync(configPath)) return false;
  const raw = fs.readFileSync(configPath, "utf8");
  const cfg = JSON.parse(raw);
  let changed = false;

  if (env.BOTNAME && env.BOTNAME.trim() && cfg.BOTNAME !== env.BOTNAME.trim()) {
    cfg.BOTNAME = env.BOTNAME.trim();
    changed = true;
  }
  if (env.PREFIX && env.PREFIX.trim() && cfg.PREFIX !== env.PREFIX.trim()) {
    cfg.PREFIX = env.PREFIX.trim();
    changed = true;
  }
  if (Array.isArray(cfg.ADMINBOT)) {
    const normalized = cfg.ADMINBOT.map((x) => String(x).trim()).filter(Boolean);
    if (JSON.stringify(cfg.ADMINBOT) !== JSON.stringify(normalized)) {
      cfg.ADMINBOT = normalized;
      changed = true;
    }
  }
  if (Array.isArray(cfg.NDH)) {
    const normalized = cfg.NDH.map((x) => String(x).trim()).filter(Boolean);
    if (JSON.stringify(cfg.NDH) !== JSON.stringify(normalized)) {
      cfg.NDH = normalized;
      changed = true;
    }
  }
  if (env.ADMINBOT && env.ADMINBOT.trim()) {
    const list = parseUidList(env.ADMINBOT);
    if (list && list.length > 0 && JSON.stringify(cfg.ADMINBOT) !== JSON.stringify(list)) {
      cfg.ADMINBOT = list;
      changed = true;
    }
  }
  if (env.NDH && env.NDH.trim()) {
    const ndhList = parseUidList(env.NDH);
    if (ndhList && ndhList.length > 0 && JSON.stringify(cfg.NDH) !== JSON.stringify(ndhList)) {
      cfg.NDH = ndhList;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(configPath, JSON.stringify(cfg, null, 4), "utf8");
  }
  return changed;
}

function ensureDatabaseModels(rootDir = process.cwd()) {
  const dbDir = path.join(rootDir, "includes", "database");
  const modelsDir = path.join(dbDir, "models");
  fs.mkdirSync(modelsDir, { recursive: true });

  const files = {
    [path.join(dbDir, "model.js")]: `module.exports = function (input) {\n\tconst force = false;\n\n\tconst Users = require("./models/users")(input);\n\tconst Threads = require("./models/threads")(input);\n\tconst Currencies = require("./models/currencies")(input);\n\n\tUsers.sync({ force });\n\tThreads.sync({ force });\n\tCurrencies.sync({ force });\n\n\treturn {\n\t\tmodel: {\n\t\t\tUsers,\n\t\t\tThreads,\n\t\t\tCurrencies\n\t\t},\n\t\tuse: function (modelName) {\n\t\t\treturn this.model[\`\${modelName}\`];\n\t\t}\n\t};\n};\n`,
    [path.join(modelsDir, "users.js")]: `module.exports = function({ sequelize, Sequelize }) {\n\tlet Users = sequelize.define('Users', {\n\t\tnum: {\n\t\t\ttype: Sequelize.INTEGER,\n\t\t\tprimaryKey: true,\n\t\t\tautoIncrement: true\n\t\t},\n\t\tuserID: {\n\t\t\ttype: Sequelize.BIGINT,\n\t\t\tunique: true\n\t\t},\n\t\tname: {\n\t\t\ttype: Sequelize.STRING\n\t\t},\n\t\tdata: {\n\t\t\ttype: Sequelize.JSON\n\t\t}\n\t});\n\n\treturn Users;\n};\n`,
    [path.join(modelsDir, "threads.js")]: `module.exports = function({ sequelize, Sequelize }) {\n\tlet Threads = sequelize.define('Threads', {\n\t\tnum: {\n\t\t\ttype: Sequelize.INTEGER,\n\t\t\tprimaryKey: true,\n\t\t\tautoIncrement: true\n\t\t},\n\t\tthreadID: {\n\t\t\ttype: Sequelize.BIGINT,\n\t\t\tunique: true\n\t\t},\n\t\tthreadInfo: {\n\t\t\ttype: Sequelize.JSON\n\t\t},\n\t\tdata: {\n\t\t\ttype: Sequelize.JSON\n\t\t}\n\t});\n\n\treturn Threads;\n};\n`,
    [path.join(modelsDir, "currencies.js")]: `module.exports = function({ sequelize, Sequelize }) {\n\tlet Currencies = sequelize.define('Currencies', {\n\t\tnum: {\n\t\t\ttype: Sequelize.INTEGER,\n\t\t\tprimaryKey: true,\n\t\t\tautoIncrement: true\n\t\t},\n\t\tuserID: {\n\t\t\ttype: Sequelize.BIGINT,\n\t\t\tunique: true\n\t\t},\n\t\tmoney: {\n\t\t\ttype: Sequelize.BIGINT,\n\t\t\tdefaultValue: 0\n\t\t},\n\t\texp: {\n\t\t\ttype: Sequelize.BIGINT,\n\t\t\tdefaultValue: 0\n\t\t},\n\t\tdata: {\n\t\t\ttype: Sequelize.JSON\n\t\t}\n\t});\n\n\treturn Currencies;\n};\n`
  };

  let created = 0;
  for (const [filePath, content] of Object.entries(files)) {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, content, "utf8");
      created += 1;
    }
  }
  return created;
}

module.exports = {
  ENV_COOKIE_KEYS,
  parseFbState,
  resolveAppStatePath,
  hasValidAppStateFile,
  syncAppStateFromEnv,
  syncConfigFromEnv,
  ensureDatabaseModels
};
