const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { wrapCanvasText } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "stylish",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Stylish neon studio logo generator",
  commandCategory: "text maker",
  usages: "stylish [text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) {
    return api.sendMessage("Please enter text (e.g. stylish Al Mamun).", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `stylish_${Date.now()}.png`);

  try {
    const canvas = createCanvas(960, 480);
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 960, 480);
    bg.addColorStop(0, "#090d16");
    bg.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 480);

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 904, 424);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#0ea5e9";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 60px Sans";
    const lines = wrapCanvasText(ctx, text.toUpperCase(), 800).slice(0, 3);
    const startY = 235 - ((lines.length - 1) * 36);
    lines.forEach((line, i) => ctx.fillText(line, 480, startY + i * 72));

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "16px Sans";
    ctx.fillText("MAMUN_BOT Studio · @hunterking42", 480, 428);

    fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
    return api.sendMessage(
      { body: "✨ Stylish Logo Ready", attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to generate stylish logo: ${err.message}`, threadID, messageID);
  }
};
