// MOCKED — in-memory Sequelize/SQLite replacement (data lost on container sleep)
const Sequelize = {
  INTEGER: 'INTEGER',
  BIGINT: 'BIGINT',
  STRING: 'STRING',
  TEXT: 'TEXT',
  BOOLEAN: 'BOOLEAN',
  JSON: 'JSON',
  DATE: 'DATE',
  FLOAT: 'FLOAT',
};

function createRecord(table, rawData, schema) {
  const record = { ...rawData };
  for (const [key, def] of Object.entries(schema || {})) {
    if (record[key] === undefined && def && def.defaultValue !== undefined) {
      record[key] = def.defaultValue;
    }
  }

  return {
    ...record,
    get(opts) {
      if (opts && opts.plain) {
        const plain = {};
        for (const k of Object.keys(this)) {
          if (typeof this[k] !== 'function') plain[k] = this[k];
        }
        return plain;
      }
      return this;
    },
    async update(options = {}) {
      Object.assign(this, options);
      Object.assign(record, options);
      return this;
    },
    async destroy() {
      const idx = table.indexOf(this);
      if (idx !== -1) table.splice(idx, 1);
      return 1;
    },
  };
}

function matchesWhere(item, where) {
  if (!where) return true;
  return Object.entries(where).every(([k, v]) => item[k] == v);
}

const tables = new Map();

const sequelize = {
  async authenticate() {
    console.warn('[AI Studio] SQLite mocked in-memory — data resets on restart');
    return true;
  },
  define(name, schema) {
    if (!tables.has(name)) tables.set(name, []);
    const table = tables.get(name);
    let autoId = 1;

    return {
      async sync() {
        return true;
      },
      async findAll({ where, attributes } = {}) {
        const rows = table.filter((r) => matchesWhere(r, where));
        if (!Array.isArray(attributes)) return rows;
        return rows.map((r) => ({
          get() {
            const out = {};
            for (const attr of attributes) out[attr] = r[attr];
            return out;
          },
        }));
      },
      async findOne({ where } = {}) {
        return table.find((r) => matchesWhere(r, where)) || null;
      },
      async create(data = {}) {
        const rec = createRecord(table, { num: autoId++, ...data }, schema);
        table.push(rec);
        return rec;
      },
      async findOrCreate({ where = {}, defaults = {} } = {}) {
        const existing = table.find((r) => matchesWhere(r, where));
        if (existing) return [existing, false];
        const rec = createRecord(table, { num: autoId++, ...where, ...defaults }, schema);
        table.push(rec);
        return [rec, true];
      },
    };
  },
};

module.exports.sequelize = sequelize;
module.exports.Sequelize = Sequelize;