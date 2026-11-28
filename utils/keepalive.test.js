const test = require("node:test");
const assert = require("node:assert/strict");
const {
  resolveKeepAliveUrl,
  resolveKeepAliveIntervalMs,
  startKeepAlive
} = require("./keepalive");

test("resolveKeepAliveUrl resolves RENDER_EXTERNAL_URL and appends /healthz", () => {
  const url = resolveKeepAliveUrl({
    RENDER_EXTERNAL_URL: "https://al-mamun-khan-bot.onrender.com/"
  });
  assert.equal(url, "https://al-mamun-khan-bot.onrender.com/healthz");
});

test("resolveKeepAliveUrl prefers KEEP_ALIVE_URL and preserves /healthz suffix", () => {
  const url = resolveKeepAliveUrl({
    KEEP_ALIVE_URL: "https://custom.example.com/healthz",
    RENDER_EXTERNAL_URL: "https://al-mamun-khan-bot.onrender.com"
  });
  assert.equal(url, "https://custom.example.com/healthz");
});

test("resolveKeepAliveUrl ignores placeholder and localhost by default", () => {
  assert.equal(resolveKeepAliveUrl({ APP_URL: "MY_APP_URL" }), null);
  assert.equal(resolveKeepAliveUrl({ APP_URL: "http://localhost:3000" }), null);
  assert.equal(
    resolveKeepAliveUrl({
      APP_URL: "http://localhost:3000",
      KEEP_ALIVE_ALLOW_LOCAL: "true"
    }),
    "http://localhost:3000/healthz"
  );
});

test("resolveKeepAliveIntervalMs clamps values and falls back to 14m", () => {
  assert.equal(resolveKeepAliveIntervalMs({}), 14 * 60 * 1000);
  assert.equal(resolveKeepAliveIntervalMs({ KEEP_ALIVE_INTERVAL_MINUTES: "bad" }), 14 * 60 * 1000);
  assert.equal(resolveKeepAliveIntervalMs({ KEEP_ALIVE_INTERVAL_MINUTES: "0.2" }), 1 * 60 * 1000);
  assert.equal(resolveKeepAliveIntervalMs({ KEEP_ALIVE_INTERVAL_MINUTES: "10" }), 10 * 60 * 1000);
  assert.equal(resolveKeepAliveIntervalMs({ KEEP_ALIVE_INTERVAL_MINUTES: "60" }), 14 * 60 * 1000);
});

test("startKeepAlive skips when disabled or missing URL", async () => {
  const disabled = startKeepAlive({ env: { KEEP_ALIVE_ENABLED: "false" } });
  assert.equal(disabled.enabled, false);
  assert.equal(disabled.reason, "disabled");
  assert.equal(await disabled.pingOnce(), null);

  const missing = startKeepAlive({ env: {} });
  assert.equal(missing.enabled, false);
  assert.equal(missing.reason, "missing_url");
});

test("startKeepAlive runs periodic pingFn, tracks status, and stops cleanly", async () => {
  let scheduledCallback = null;
  let clearedTimer = null;
  const fakeTimer = { unref() {} };

  const handle = startKeepAlive({
    env: {
      RENDER_EXTERNAL_URL: "https://bot.onrender.com",
      KEEP_ALIVE_INTERVAL_MINUTES: "5"
    },
    pingFn: async (url) => ({
      ok: true,
      statusCode: 200,
      url,
      timestamp: "2026-11-27T12:00:00.000Z"
    }),
    setIntervalFn: (fn, ms) => {
      assert.equal(ms, 5 * 60 * 1000);
      scheduledCallback = fn;
      return fakeTimer;
    },
    clearIntervalFn: (timer) => {
      clearedTimer = timer;
    }
  });

  assert.equal(handle.enabled, true);
  assert.equal(handle.intervalMinutes, 5);
  assert.equal(typeof scheduledCallback, "function");

  await handle.pingOnce();
  const state = handle.getState();
  assert.equal(state.lastStatus, 200);
  assert.equal(state.lastError, null);
  assert.equal(state.totalPings, 1);

  handle.stop();
  assert.equal(clearedTimer, fakeTimer);
  assert.equal(await handle.pingOnce(), null);
});
