const fs = require("fs");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText } = require("../../utils/canvasTemplates");

const CHARACTER_PRESETS = [
  { id: 1, name: "Naruto Uzumaki", color: "#f97316", accent: "#fb923c" },
  { id: 2, name: "Sasuke Uchiha", color: "#4f46e5", accent: "#818cf8" },
  { id: 3, name: "Gojo Satoru", color: "#0284c7", accent: "#38bdf8" },
  { id: 4, name: "Tanjiro Kamado", color: "#059669", accent: "#34d399" },
  { id: 5, name: "Nezuko Kamado", color: "#db2777", accent: "#f472b6" },
  { id: 6, name: "Monkey D. Luffy", color: "#dc2626", accent: "#f87171" },
  { id: 7, name: "Roronoa Zoro", color: "#15803d", accent: "#4ade80" },
  { id: 8, name: "Levi Ackerman", color: "#334155", accent: "#94a3b8" },
  { id: 9, name: "Eren Yeager", color: "#0f766e", accent: "#2dd4bf" },
  { id: 10, name: "Mikasa Ackerman", color: "#be123c", accent: "#fb7185" },
  { id: 11, name: "Sung Jinwoo", color: "#6d28d9", accent: "#a78bfa" },
  { id: 12, name: "Itachi Uchiha", color: "#991b1b", accent: "#f87171" },
  { id: 13, name: "Kakashi Hatake", color: "#475569", accent: "#cbd5e1" },
  { id: 14, name: "Zero Two", color: "#e11d48", accent: "#fda4af" },
  { id: 15, name: "Megumin", color: "#b91c1c", accent: "#fbbf24" },
  { id: 16, name: "Hinata Hyuga", color: "#7c3aed", accent: "#c4b5fd" },
  { id: 17, name: "Killua Zoldyck", color: "#2563eb", accent: "#60a5fa" },
  { id: 18, name: "Sukuna", color: "#9f1239", accent: "#fb7185" },
  { id: 19, name: "Yuji Itadori", color: "#ea580c", accent: "#fdba74" },
  { id: 20, name: "Goku", color: "#d97706", accent: "#fcd34d" },
  { id: 21, name: "Sakura Haruno", color: "#ec4899", accent: "#f9a8d4" }
];

module.exports.config = {
  name: "banner",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate a custom anime cover banner",
  commandCategory: "game",
  usages: "{number}|{name1}|{name2}|{name3}|{color}",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  const parts = args
    .join(" ")
    .trim()
    .split("|")
    .map((p) => p.trim());

  const idxRaw = parseInt(parts[0], 10);
  const preset =
    CHARACTER_PRESETS[
      Number.isFinite(idxRaw) && idxRaw >= 1 && idxRaw <= CHARACTER_PRESETS.length
        ? idxRaw - 1
        : 2
    ];
  const mainName = parts[1] || "Al Mamun khan";
  const subName = parts[2] || preset.name;
  const tagLine = parts[3] || "@hunterking42";
  const customColor =
    parts[4] && !/^no$/i.test(parts[4]) ? parts[4] : preset.color;

  try {
    const outDir = path.join(__dirname, "tad");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `banner_${Date.now()}.png`);

    const portraitUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
      `${preset.name} anime character portrait digital art vibrant clean background`
    )}?width=640&height=640&nologo=true&safe=true`;
    const portrait = await loadImageSafe(portraitUrl);

    const canvas = createCanvas(1280, 720);
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, customColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Geometric accents
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.arc(980, 360, 290, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = preset.accent;
    ctx.fillRect(64, 150, 10, 420);

    if (portrait) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(980, 360, 240, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(portrait, 740, 120, 480, 480);
      ctx.restore();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(980, 360, 240, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = preset.accent;
    ctx.font = "bold 24px Sans";
    ctx.fillText(`CHARACTER #${preset.id} · ${preset.name.toUpperCase()}`, 100, 185);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 74px Sans";
    const titleLines = wrapCanvasText(ctx, mainName, 600);
    ctx.fillText(titleLines[0].slice(0, 24), 100, 295);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "36px Sans";
    ctx.fillText(subName.slice(0, 36), 100, 370);

    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(100, 430, 360, 56);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Sans";
    ctx.fillText(tagLine.slice(0, 28), 124, 467);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "18px Sans";
    ctx.fillText("MAMUN_BOT · Al Mamun khan (@hunterking42)", 100, 650);

    fs.writeFileSync(outPath, canvas.toBuffer("image/png"));

    return api.sendMessage(
      {
        body: `🎨 আপনার ব্যানার তৈরি হয়েছে! (${preset.name})`,
        attachment: fs.createReadStream(outPath)
      },
      event.threadID,
      () => {
        if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
      },
      event.messageID
    );
  } catch (err) {
    return api.sendMessage("❌ ব্যানার তৈরি করতে সমস্যা হয়েছে।", event.threadID, event.messageID);
  }
};