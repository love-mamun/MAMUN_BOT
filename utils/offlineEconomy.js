const { createCanvas, loadImage } = require("canvas");
const { getStore, todayKey } = require("./store");
const { fetchAvatarSafe } = require("./canvasTemplates");

const SHOP_CATALOG = [
  { id: "vip", name: "VIP Star", price: 500, desc: "Golden star profile title" },
  { id: "coder", name: "Code Master", price: 800, desc: "Developer badge on XP card" },
  { id: "crescent", name: "Crescent Scholar", price: 600, desc: "Islamic knowledge badge" },
  { id: "champion", name: "Arena Champion", price: 1200, desc: "Top mini-game competitor badge" },
  { id: "legend", name: "MAMUN Legend", price: 2500, desc: "Prestigious founder-tier title" }
];

const SHIFT_JOBS = [
  { job: "Full-Stack Coder", bn: "ওয়েব ডেভেলপার", min: 180, max: 350 },
  { job: "Graphic Designer", bn: "গ্রাফিক ডিজাইনার", min: 150, max: 300 },
  { job: "Teacher", bn: "শিক্ষক", min: 160, max: 290 },
  { job: "Bot Architect", bn: "বট ইঞ্জিনিয়ার", min: 220, max: 400 },
  { job: "Delivery Rider", bn: "ডেলিভারি রাইডার", min: 120, max: 240 }
];

async function getWallet(Currencies, uid) {
  if (!Currencies || typeof Currencies.getData !== "function") return 0;
  try {
    const data = await Currencies.getData(uid);
    return Number((data && data.money) || 0);
  } catch {
    return 0;
  }
}

async function addWallet(Currencies, uid, delta) {
  if (!Currencies) return 0;
  try {
    if (delta >= 0 && typeof Currencies.increaseMoney === "function") {
      await Currencies.increaseMoney(uid, delta);
    } else if (delta < 0 && typeof Currencies.decreaseMoney === "function") {
      await Currencies.decreaseMoney(uid, Math.abs(delta));
    }
    return await getWallet(Currencies, uid);
  } catch {
    return 0;
  }
}

function getLevelInfo(xp = 0) {
  const cleanXp = Math.max(0, Number(xp || 0));
  const level = Math.floor(Math.sqrt(cleanXp / 50)) + 1;
  const curThreshold = 50 * Math.pow(level - 1, 2);
  const nextThreshold = 50 * Math.pow(level, 2);
  const progress = Math.min(100, Math.round(((cleanXp - curThreshold) / Math.max(1, nextThreshold - curThreshold)) * 100));
  return { xp: cleanXp, level, progress, nextThreshold };
}

function makeProgressBar(pct = 0, width = 12) {
  const filled = Math.round((Math.min(100, Math.max(0, pct)) / 100) * width);
  return "█".repeat(filled) + "░".repeat(width - filled);
}

async function renderXpCardPng({ uid, name = "Member", wallet = 0 }) {
  const store = getStore();
  const profile = store.getOfflineProfile(uid);
  const lvl = getLevelInfo(profile.xp);

  const canvas = createCanvas(900, 420);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 900, 420);
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.roundRect(28, 28, 844, 364, 18);
  ctx.fill();

  const avBuf = await fetchAvatarSafe(uid, name, 200);
  const av = await loadImage(avBuf);
  ctx.drawImage(av, 58, 90, 200, 200);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 34px Sans";
  ctx.fillText(String(name).slice(0, 22), 290, 128);

  if (profile.equippedBadge) {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 20px Sans";
    ctx.fillText(`★ ${profile.equippedBadge}`, 290, 162);
  }

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 28px Monospace";
  ctx.fillText(`LEVEL ${lvl.level}  ·  XP ${lvl.xp}/${lvl.nextThreshold}`, 290, 212);

  // XP progress bar
  ctx.fillStyle = "#334155";
  ctx.fillRect(290, 236, 520, 24);
  ctx.fillStyle = "#0ea5e9";
  ctx.fillRect(290, 236, Math.max(16, Math.round((lvl.progress / 100) * 520)), 24);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "20px Monospace";
  ctx.fillText(`Wallet: ${wallet} · Bank: ${profile.bank} · Streak: ${profile.streak}d`, 290, 304);
  ctx.fillStyle = "#64748b";
  ctx.font = "16px Sans";
  ctx.fillText("MAMUN_BOT Leveling & Economy · @hunterking42", 290, 354);
  return canvas.toBuffer("image/png");
}

function claimDailyStreak(uid) {
  const store = getStore();
  const today = todayKey();
  const prof = store.getOfflineProfile(uid);
  if (prof.lastStreakDay === today) {
    return { ok: false, streak: prof.streak, nextReward: 0 };
  }
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const nextStreak = prof.lastStreakDay === yesterday ? Number(prof.streak || 0) + 1 : 1;
  const reward = 150 + Math.min(nextStreak, 30) * 25;
  const updated = store.updateOfflineProfile(uid, (p) => {
    p.streak = nextStreak;
    p.lastStreakDay = today;
    p.xp = Number(p.xp || 0) + 40;
    if (nextStreak >= 7 && !p.achievements.includes("7-Day Streak")) {
      p.achievements.push("7-Day Streak");
    }
    return p;
  });
  return { ok: true, streak: updated.streak, reward, xp: updated.xp };
}

module.exports = {
  SHOP_CATALOG,
  SHIFT_JOBS,
  getWallet,
  addWallet,
  getLevelInfo,
  makeProgressBar,
  renderXpCardPng,
  claimDailyStreak
};
