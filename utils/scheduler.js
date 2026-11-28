const axios = require("axios");
const { getStore } = require("./store");

const prayerCache = new Map();

function getDhakaParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false
  }).formatToParts(date);
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    dateKey: `${map.year}-${map.month}-${map.day}`,
    minuteKey: `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}`,
    hhmm: `${map.hour}:${map.minute}`,
    minute: Number(map.minute),
    hour: Number(map.hour),
    day: Number(map.day),
    month: Number(map.month),
    dow: weekdayMap[map.weekday] ?? 0
  };
}

function matchesCronField(expr, value) {
  if (expr === "*") return true;
  if (expr.startsWith("*/")) {
    const step = Number(expr.slice(2));
    return Number.isFinite(step) && step > 0 && value % step === 0;
  }
  const items = expr.split(",");
  for (const item of items) {
    if (item.includes("-")) {
      const [a, b] = item.split("-").map(Number);
      if (value >= a && value <= b) return true;
    } else if (Number(item) === value) {
      return true;
    }
  }
  return false;
}

function matchesCron(cronExpr, now = new Date()) {
  if (!cronExpr || typeof cronExpr !== "string") return false;
  const parts = cronExpr.trim().split(/\s+/);
  if (parts.length !== 5) return false;
  const d = getDhakaParts(now);
  return (
    matchesCronField(parts[0], d.minute) &&
    matchesCronField(parts[1], d.hour) &&
    matchesCronField(parts[2], d.day) &&
    matchesCronField(parts[3], d.month) &&
    matchesCronField(parts[4], d.dow)
  );
}

async function getDailyPrayerTimings(city = "Dhaka") {
  const cleanCity = String(city || "Dhaka").trim() || "Dhaka";
  const { dateKey } = getDhakaParts();
  const cacheKey = `${cleanCity.toLowerCase()}:${dateKey}`;
  if (prayerCache.has(cacheKey)) return prayerCache.get(cacheKey);

  try {
    const res = await axios.get("https://api.aladhan.com/v1/timingsByCity", {
      params: {
        city: cleanCity,
        country: cleanCity.toLowerCase() === "dhaka" ? "Bangladesh" : "",
        method: 1
      },
      timeout: 8000
    });
    const timings = res.data?.data?.timings;
    if (timings) {
      const normalized = {
        Fajr: String(timings.Fajr || "").slice(0, 5),
        Dhuhr: String(timings.Dhuhr || "").slice(0, 5),
        Asr: String(timings.Asr || "").slice(0, 5),
        Maghrib: String(timings.Maghrib || "").slice(0, 5),
        Isha: String(timings.Isha || "").slice(0, 5)
      };
      prayerCache.set(cacheKey, normalized);
      return normalized;
    }
  } catch {
    // ignore network failure
  }
  return null;
}

function formatScheduledMessage(job, threadConfig, extraLabel = "") {
  const lang = threadConfig?.lang || "auto";
  const bn = job.messageBn || job.messageEn || job.title;
  const en = job.messageEn || job.messageBn || job.title;
  const header = extraLabel ? `${extraLabel}\n` : "";
  if (lang === "bn") return `${header}📢 ${bn}`;
  if (lang === "en") return `${header}📢 ${en}`;
  if (bn === en) return `${header}📢 ${bn}`;
  return `${header}📢 ${bn}\n\n${en}`;
}

function startScheduler({ api, store = getStore(), logger = console.log } = {}) {
  if (!api || typeof api.sendMessage !== "function") {
    return { stop() {} };
  }

  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const now = new Date();
      const dhaka = getDhakaParts(now);
      const jobs = store.listSchedules();

      for (const job of jobs) {
        if (!job.enabled) continue;
        const threadCfg = store.getThreadConfig(job.threadID);

        if (job.type === "once" && job.runAt) {
          const targetMs = Date.parse(job.runAt);
          if (Number.isFinite(targetMs) && now.getTime() >= targetMs && !job.lastRunAt) {
            const body = formatScheduledMessage(job, threadCfg);
            await new Promise((resolve) => {
              api.sendMessage(body, job.threadID, () => resolve());
            });
            store.updateSchedule(job.id, { enabled: false, lastRunAt: now.toISOString() });
          }
          continue;
        }

        if (job.type === "cron" && job.cronExpr) {
          if (job.lastRunAt) {
            const lastDhaka = getDhakaParts(new Date(job.lastRunAt));
            if (lastDhaka.minuteKey === dhaka.minuteKey) continue;
          }
          if (matchesCron(job.cronExpr, now)) {
            const body = formatScheduledMessage(job, threadCfg);
            await new Promise((resolve) => {
              api.sendMessage(body, job.threadID, () => resolve());
            });
            store.updateSchedule(job.id, { lastRunAt: now.toISOString() });
          }
          continue;
        }

        if (job.type === "prayer") {
          if (job.lastRunAt) {
            const lastDhaka = getDhakaParts(new Date(job.lastRunAt));
            if (lastDhaka.minuteKey === dhaka.minuteKey) continue;
          }
          const timings = await getDailyPrayerTimings(job.city || "Dhaka");
          if (!timings) continue;
          const prayerMatch = Object.entries(timings).find(([, hhmm]) => hhmm === dhaka.hhmm);
          if (prayerMatch) {
            const [prayerName, hhmm] = prayerMatch;
            const prayerBnMap = {
              Fajr: "ফজর",
              Dhuhr: "যোহর",
              Asr: "আসর",
              Maghrib: "মাগরিব",
              Isha: "এশা"
            };
            const label = `🕌 ${prayerBnMap[prayerName] || prayerName} নামাজের ওয়াক্ত (${job.city || "Dhaka"} · ${hhmm})\n(${prayerName} Prayer Time)`;
            const body = formatScheduledMessage(job, threadCfg, label);
            await new Promise((resolve) => {
              api.sendMessage(body, job.threadID, () => resolve());
            });
            store.updateSchedule(job.id, { lastRunAt: now.toISOString() });
          }
        }
      }
    } catch (err) {
      logger(`[ Scheduler ] » Tick error: ${err.message}`);
    } finally {
      running = false;
    }
  };

  const timer = setInterval(tick, 30000);
  if (typeof timer.unref === "function") timer.unref();
  setTimeout(tick, 5000);

  return {
    stop() {
      clearInterval(timer);
    },
    tick
  };
}

module.exports = {
  matchesCron,
  getDhakaParts,
  getDailyPrayerTimings,
  startScheduler
};
