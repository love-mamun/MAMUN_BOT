const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {
  parseFbState,
  syncAppStateFromEnv,
  syncConfigFromEnv,
  ensureDatabaseModels
} = require("./fbstate");

test("parseFbState parses standard JSON array cookies", () => {
  const raw = JSON.stringify([
    { key: "c_user", value: "1000123", domain: "facebook.com" },
    { name: "xs", value: "abc%3A1" }
  ]);
  const parsed = parseFbState(raw, "2026-01-01T00:00:00.000Z");
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].key, "c_user");
  assert.equal(parsed[1].key, "xs");
  assert.equal(parsed[1].domain, "facebook.com");
  assert.equal(parsed[1].path, "/");
});

test("parseFbState parses base64-encoded appstate JSON", () => {
  const b64 = Buffer.from(
    JSON.stringify([{ key: "datr", value: "xyz123" }]),
    "utf8"
  ).toString("base64");
  const parsed = parseFbState(b64, "2026-01-01T00:00:00.000Z");
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].key, "datr");
  assert.equal(parsed[0].value, "xyz123");
});

test("parseFbState parses raw cookie header string", () => {
  const parsed = parseFbState(
    "c_user=100048922626201; xs=token_val=1; datr=abc",
    "2026-01-01T00:00:00.000Z"
  );
  assert.equal(parsed.length, 3);
  assert.deepEqual(
    parsed.map((c) => [c.key, c.value]),
    [
      ["c_user", "100048922626201"],
      ["xs", "token_val=1"],
      ["datr", "abc"]
    ]
  );
});

test("syncAppStateFromEnv writes FB3STATE to configured APPSTATEPATH", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fbstate-test-"));
  const cfgPath = path.join(tmpDir, "config.json");
  fs.writeFileSync(cfgPath, JSON.stringify({ APPSTATEPATH: "custom_state.json" }), "utf8");

  const result = syncAppStateFromEnv({
    env: { FB3STATE: "c_user=12345; xs=secret" },
    rootDir: tmpDir,
    configPath: cfgPath
  });

  assert.equal(result.written, true);
  assert.equal(result.ready, true);
  assert.equal(result.source, "FB3STATE");
  assert.equal(result.count, 2);

  const written = JSON.parse(fs.readFileSync(path.join(tmpDir, "custom_state.json"), "utf8"));
  assert.equal(written[0].key, "c_user");
  assert.equal(written[0].value, "12345");
});

test("syncAppStateFromEnv reports not ready when no env and no file exist", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fbstate-empty-"));
  const result = syncAppStateFromEnv({ env: {}, rootDir: tmpDir });
  assert.equal(result.written, false);
  assert.equal(result.ready, false);
});

test("syncConfigFromEnv updates BOTNAME, PREFIX, ADMINBOT, and NDH from env", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cfg-test-"));
  const cfgPath = path.join(tmpDir, "config.json");
  fs.writeFileSync(
    cfgPath,
    JSON.stringify({ BOTNAME: "Old", PREFIX: "!", ADMINBOT: [], NDH: [] }),
    "utf8"
  );

  const changed = syncConfigFromEnv({
    env: {
      BOTNAME: "Al Mamun khan (@hunterking42)",
      PREFIX: "/",
      ADMINBOT: "10001, 10002",
      NDH: '["20001", "20002"]'
    },
    configPath: cfgPath
  });

  assert.equal(changed, true);
  const updated = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  assert.equal(updated.BOTNAME, "Al Mamun khan (@hunterking42)");
  assert.equal(updated.PREFIX, "/");
  assert.deepEqual(updated.ADMINBOT, ["10001", "10002"]);
  assert.deepEqual(updated.NDH, ["20001", "20002"]);
});

test("ensureDatabaseModels creates missing model files cleanly", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "db-models-test-"));
  const created = ensureDatabaseModels(tmpDir);
  assert.equal(created, 4);
  assert.equal(fs.existsSync(path.join(tmpDir, "includes/database/model.js")), true);
  assert.equal(fs.existsSync(path.join(tmpDir, "includes/database/models/users.js")), true);
  assert.equal(fs.existsSync(path.join(tmpDir, "includes/database/models/threads.js")), true);
  assert.equal(fs.existsSync(path.join(tmpDir, "includes/database/models/currencies.js")), true);
  assert.equal(ensureDatabaseModels(tmpDir), 0);
});
