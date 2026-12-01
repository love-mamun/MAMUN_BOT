const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");

module.exports.config = {
  name: "moon",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "See the moon phase & astronomical card for any date (DD/MM/YYYY)",
  commandCategory: "imgur",
  usages: "DD/MM/YYYY",
  cooldowns: 5
};

function getMoonPhaseInfo(date) {
  const synodicMonth = 29.53058867;
  const refNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - refNewMoon) / 86400000;
  const age = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const phase = age / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);

  let label = "New Moon 🌑";
  if (phase >= 0.03 && phase < 0.22) label = "Waxing Crescent 🌒";
  else if (phase < 0.28) label = "First Quarter 🌓";
  else if (phase < 0.47) label = "Waxing Gibbous 🌔";
  else if (phase < 0.53) label = "Full Moon 🌕";
  else if (phase < 0.72) label = "Waning Gibbous 🌖";
  else if (phase < 0.78) label = "Last Quarter 🌗";
  else if (phase < 0.97) label = "Waning Crescent 🌘";

  return { age: age.toFixed(1), phase, illumination, label };
}

function parseDateArg(input) {
  const str = String(input || "").trim();
  const m = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const y = parseInt(m[3], 10);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return { date: new Date(Date.UTC(y, mo - 1, d, 12, 0, 0)), formatted: `${String(d).padStart(2, "0")}/${String(mo).padStart(2, "0")}/${y}` };
}

function renderMoonCanvas(info, dateLabel) {
  const w = 800, h = 520;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#050816";
  ctx.fillRect(0, 0, w, h);

  // Subtle starfield
  for (let i = 0; i < 90; i++) {
    const sx = (i * 97 + 17) % w;
    const sy = (i * 53 + 31) % h;
    ctx.fillStyle = `rgba(255,255,255,${0.25 + (i % 5) * 0.14})`;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 2) + 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const cx = w / 2, cy = 225, r = 128;

  // Glow
  const glow = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.55);
  glow.addColorStop(0, "rgba(226,232,240,0.28)");
  glow.addColorStop(1, "rgba(5,8,22,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  // Dark disc
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Illuminated portion
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = "#f1f5f9";
  if (info.illumination > 2) {
    const shift = Math.cos(info.phase * 2 * Math.PI) * r;
    const isWaxing = info.phase <= 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, !isWaxing);
    ctx.ellipse(cx, cy, Math.abs(shift), r, 0, Math.PI / 2, -Math.PI / 2, isWaxing ? shift < 0 : shift > 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 30px Sans";
  ctx.textAlign = "center";
  ctx.fillText(`${info.label}`, cx, 412);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "20px Sans";
  ctx.fillText(`Date: ${dateLabel} · Illumination: ${info.illumination}% · Lunar Age: ${info.age} days`, cx, 450);

  ctx.fillStyle = "#64748b";
  ctx.font = "15px Sans";
  ctx.fillText("MAMUN_BOT · Al Mamun khan (@hunterking42)", cx, 490);

  return canvas.toBuffer("image/png");
}

module.exports.run = async function ({ api, event, args }) {
  const input = args.join(" ").trim();
  const parsed = input ? parseDateArg(input) : { date: new Date(), formatted: new Date().toLocaleDateString("en-GB") };
  if (!parsed) {
    return api.sendMessage("সঠিক তারিখের ফরম্যাট দিন: `moon DD/MM/YYYY` (যেমন: `moon 15/08/2003`)", event.threadID, event.messageID);
  }

  const info = getMoonPhaseInfo(parsed.date);
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `moon_${Date.now()}.png`);

  try {
    fs.writeFileSync(outPath, renderMoonCanvas(info, parsed.formatted));
    return api.sendMessage(
      {
        body: `🌙 ${parsed.formatted} তারিখের চাঁদ:\n• অবস্থা: ${info.label}\n• উজ্জ্বলতা (Illumination): ${info.illumination}%\n• চন্দ্র বয়স: ${info.age} দিন`,
        attachment: fs.createReadStream(outPath)
      },
      event.threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      event.messageID
    );
  } catch {
    return api.sendMessage("❌ চাঁদের ছবি তৈরি করা যায়নি।", event.threadID, event.messageID);
  }
};
