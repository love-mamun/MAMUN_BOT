const http = require("http");
const https = require("https");

const DEFAULT_INTERVAL_MINUTES = 14;
const MIN_INTERVAL_MINUTES = 1;
const MAX_INTERVAL_MINUTES = 14;
const DEFAULT_TIMEOUT_MS = 8000;

function isLocalHostname(hostname) {
  const host = String(hostname || "").toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "[::1]"
  );
}

function resolveKeepAliveUrl(env = process.env) {
  const candidates = [
    env.KEEP_ALIVE_URL,
    env.RENDER_EXTERNAL_URL,
    env.APP_URL
  ];

  const allowLocal = String(env.KEEP_ALIVE_ALLOW_LOCAL || "").toLowerCase() === "true";

  for (const raw of candidates) {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (!trimmed || trimmed === "MY_APP_URL") continue;

    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      continue;
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      continue;
    }

    if (!allowLocal && isLocalHostname(parsed.hostname)) {
      continue;
    }

    const basePath = parsed.pathname.replace(/\/+$/, "");
    const targetPath = basePath.endsWith("/healthz") ? basePath : `${basePath}/healthz`;
    return `${parsed.origin}${targetPath}`;
  }

  return null;
}

function resolveKeepAliveIntervalMs(env = process.env) {
  const raw = env.KEEP_ALIVE_INTERVAL_MINUTES;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_INTERVAL_MINUTES * 60 * 1000;
  }
  const clamped = Math.min(MAX_INTERVAL_MINUTES, Math.max(MIN_INTERVAL_MINUTES, parsed));
  return Math.round(clamped * 60 * 1000);
}

function pingHealthEndpoint(targetUrl, { timeoutMs = DEFAULT_TIMEOUT_MS, httpModule = http, httpsModule = https } = {}) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch (err) {
      reject(err);
      return;
    }

    const client = parsed.protocol === "https:" ? httpsModule : httpModule;
    const req = client.get(
      targetUrl,
      {
        headers: {
          "User-Agent": "Al-Mamun-KeepAlive/1.0"
        },
        timeout: timeoutMs
      },
      (res) => {
        res.resume();
        const statusCode = res.statusCode || 0;
        resolve({
          ok: statusCode >= 200 && statusCode < 400,
          statusCode,
          url: targetUrl,
          timestamp: new Date().toISOString()
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error(`Keep-alive request timed out after ${timeoutMs}ms`));
    });

    req.on("error", (err) => {
      reject(err);
    });
  });
}

function startKeepAlive({
  env = process.env,
  logger = () => {},
  pingFn = pingHealthEndpoint,
  setIntervalFn = setInterval,
  clearIntervalFn = clearInterval
} = {}) {
  const enabledFlag = String(env.KEEP_ALIVE_ENABLED || "true").toLowerCase();
  if (enabledFlag === "false" || enabledFlag === "0") {
    const state = {
      enabled: false,
      reason: "disabled",
      targetUrl: null,
      intervalMinutes: 0,
      lastPingAt: null,
      lastStatus: null,
      lastError: null,
      totalPings: 0
    };
    return {
      ...state,
      getState: () => ({ ...state }),
      pingOnce: async () => null,
      stop: () => {}
    };
  }

  const targetUrl = resolveKeepAliveUrl(env);
  if (!targetUrl) {
    const state = {
      enabled: false,
      reason: "missing_url",
      targetUrl: null,
      intervalMinutes: 0,
      lastPingAt: null,
      lastStatus: null,
      lastError: null,
      totalPings: 0
    };
    return {
      ...state,
      getState: () => ({ ...state }),
      pingOnce: async () => null,
      stop: () => {}
    };
  }

  const intervalMs = resolveKeepAliveIntervalMs(env);
  const intervalMinutes = Number((intervalMs / 60000).toFixed(2));
  const state = {
    enabled: true,
    reason: "active",
    targetUrl,
    intervalMinutes,
    lastPingAt: null,
    lastStatus: null,
    lastError: null,
    totalPings: 0
  };

  let inFlight = false;
  let stopped = false;

  async function pingOnce() {
    if (stopped || inFlight) return null;
    inFlight = true;
    try {
      const result = await pingFn(targetUrl);
      state.lastPingAt = result.timestamp || new Date().toISOString();
      state.lastStatus = result.statusCode;
      state.lastError = result.ok ? null : `HTTP ${result.statusCode}`;
      state.totalPings += 1;
      return result;
    } catch (err) {
      state.lastPingAt = new Date().toISOString();
      state.lastStatus = 0;
      state.lastError = err && err.message ? err.message : String(err);
      state.totalPings += 1;
      logger(`Keep-alive ping failed: ${state.lastError}`, "[ KeepAlive ]");
      return { ok: false, statusCode: 0, error: state.lastError, timestamp: state.lastPingAt };
    } finally {
      inFlight = false;
    }
  }

  const timer = setIntervalFn(() => {
    void pingOnce();
  }, intervalMs);

  if (timer && typeof timer.unref === "function") {
    timer.unref();
  }

  logger(`Keep-alive enabled (${intervalMinutes}m) -> ${targetUrl}`, "[ KeepAlive ]");

  return {
    ...state,
    getState: () => ({ ...state }),
    pingOnce,
    stop: () => {
      if (stopped) return;
      stopped = true;
      clearIntervalFn(timer);
    }
  };
}

module.exports = {
  DEFAULT_INTERVAL_MINUTES,
  MIN_INTERVAL_MINUTES,
  MAX_INTERVAL_MINUTES,
  resolveKeepAliveUrl,
  resolveKeepAliveIntervalMs,
  pingHealthEndpoint,
  startKeepAlive
};
