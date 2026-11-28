const fs = require("fs");
const path = require("path");

const SNAPSHOT_PATH = path.join(process.cwd(), "Horizon_Database", "bot_store.json");

const Sequelize = {
  INTEGER: "INTEGER",
  BIGINT: "BIGINT",
  STRING: "STRING",
  TEXT: "TEXT",
  BOOLEAN: "BOOLEAN",
  JSON: "JSON",
  DATE: "DATE",
  FLOAT: "FLOAT"
};

const tables = new Map();
const autoIds = new Map();
let pgPool = null;
let pgEnabled = false;
let snapshotLoaded = false;

function loadSnapshotSync() {
  if (snapshotLoaded) return;
  snapshotLoaded = true;
  try {
    if (!fs.existsSync(SNAPSHOT_PATH)) return;
    const raw = fs.readFileSync(SNAPSHOT_PATH, "utf8").trim();
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      for (const [name, rows] of Object.entries(parsed)) {
        if (Array.isArray(rows)) {
          tables.set(name, rows);
          const maxNum = rows.reduce((m, r) => Math.max(m, Number(r.num || 0)), 0);
          autoIds.set(name, maxNum + 1);
        }
      }
    }
  } catch {
    // Keep clean in-memory tables if snapshot cannot be read
  }
}

function serializeTables() {
  const out = {};
  for (const [name, rows] of tables.entries()) {
    out[name] = rows.map((row) => {
      const plain = {};
      for (const k of Object.keys(row)) {
        if (typeof row[k] !== "function") plain[k] = row[k];
      }
      return plain;
    });
  }
  return out;
}

function flushSnapshotSync() {
  try {
    const dir = path.dirname(SNAPSHOT_PATH);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = `${SNAPSHOT_PATH}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(serializeTables(), null, 2), "utf8");
    fs.renameSync(tmp, SNAPSHOT_PATH);
  } catch {
    // Ignore write failure in read-only environments
  }
}

async function syncTablesToPostgres() {
  if (!pgPool || !pgEnabled) return;
  try {
    await pgPool.query(
      "INSERT INTO mamun_bot_kv (key, value, updated_at) VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()",
      ["bot_store", JSON.stringify(serializeTables())]
    );
  } catch {
    // Keep local snapshot active if remote PG fails transiently
  }
}

function wrapRecord(tableName, table, rawData, schema) {
  const record = { ...rawData };
  for (const [key, def] of Object.entries(schema || {})) {
    if (record[key] === undefined && def && def.defaultValue !== undefined) {
      record[key] = def.defaultValue;
    }
  }

  return Object.assign(record, {
    get(opts) {
      if (opts && opts.plain) {
        const plain = {};
        for (const k of Object.keys(this)) {
          if (typeof this[k] !== "function") plain[k] = this[k];
        }
        return plain;
      }
      return this;
    },
    async update(options = {}) {
      Object.assign(this, options);
      flushSnapshotSync();
      syncTablesToPostgres();
      return this;
    },
    async destroy() {
      const idx = table.indexOf(this);
      if (idx !== -1) {
        table.splice(idx, 1);
        flushSnapshotSync();
        syncTablesToPostgres();
      }
      return 1;
    }
  });
}

function matchesWhere(item, where) {
  if (!where) return true;
  return Object.entries(where).every(([k, v]) => item[k] == v);
}

const sequelize = {
  async authenticate() {
    loadSnapshotSync();
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl) {
      try {
        const { Pool } = require("pg");
        const useSsl = !/localhost|127\.0\.0\.1/i.test(dbUrl);
        pgPool = new Pool({
          connectionString: dbUrl,
          ssl: useSsl ? { rejectUnauthorized: false } : false,
          max: 5
        });
        await pgPool.query(
          "CREATE TABLE IF NOT EXISTS mamun_bot_kv (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW())"
        );
        const res = await pgPool.query("SELECT value FROM mamun_bot_kv WHERE key = $1", ["bot_store"]);
        if (res.rows && res.rows[0] && res.rows[0].value) {
          for (const [name, rows] of Object.entries(res.rows[0].value)) {
            if (Array.isArray(rows)) {
              tables.set(name, rows);
              const maxNum = rows.reduce((m, r) => Math.max(m, Number(r.num || 0)), 0);
              autoIds.set(name, maxNum + 1);
            }
          }
          flushSnapshotSync();
        }
        pgEnabled = true;
        console.log("[ DATABASE ] » Connected to durable PostgreSQL persistence!");
        return true;
      } catch (err) {
        console.warn(`[ DATABASE ] » PostgreSQL unavailable (${err.message}); using local snapshot store.`);
      }
    }
    console.log("[ DATABASE ] » Local persistent snapshot store active (Horizon_Database/bot_store.json)");
    return true;
  },
  define(name, schema) {
    loadSnapshotSync();
    if (!tables.has(name)) {
      tables.set(name, []);
    }
    if (!autoIds.has(name)) {
      const existing = tables.get(name);
      const maxNum = existing.reduce((m, r) => Math.max(m, Number(r.num || 0)), 0);
      autoIds.set(name, maxNum + 1);
    }

    const rawList = tables.get(name);
    for (let i = 0; i < rawList.length; i++) {
      if (typeof rawList[i].get !== "function") {
        rawList[i] = wrapRecord(name, rawList, rawList[i], schema);
      }
    }

    return {
      async sync() {
        return true;
      },
      async findAll({ where, attributes } = {}) {
        const table = tables.get(name) || [];
        const rows = table.filter((r) => matchesWhere(r, where));
        if (!Array.isArray(attributes)) return rows;
        return rows.map((r) => ({
          get() {
            const out = {};
            for (const attr of attributes) out[attr] = r[attr];
            return out;
          }
        }));
      },
      async findOne({ where } = {}) {
        const table = tables.get(name) || [];
        return table.find((r) => matchesWhere(r, where)) || null;
      },
      async create(data = {}) {
        const table = tables.get(name);
        const nextId = autoIds.get(name) || 1;
        autoIds.set(name, nextId + 1);
        const rec = wrapRecord(name, table, { num: nextId, ...data }, schema);
        table.push(rec);
        flushSnapshotSync();
        syncTablesToPostgres();
        return rec;
      },
      async findOrCreate({ where = {}, defaults = {} } = {}) {
        const table = tables.get(name);
        const existing = table.find((r) => matchesWhere(r, where));
        if (existing) return [existing, false];
        const nextId = autoIds.get(name) || 1;
        autoIds.set(name, nextId + 1);
        const rec = wrapRecord(name, table, { num: nextId, ...where, ...defaults }, schema);
        table.push(rec);
        flushSnapshotSync();
        syncTablesToPostgres();
        return [rec, true];
      }
    };
  }
};

module.exports.sequelize = sequelize;
module.exports.Sequelize = Sequelize;