const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { wrapCanvasText } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "transformer",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Metallic mecha emblem text generator",
  commandCategory: "logomaker",
  usages: "transformer [text]",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  const { threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) {
    return api.sendMessage("Please add text (e.g. transformer OPTIMUS).", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `transformer_${Date.now()}.png`);

  try {
    const canvas = createCanvas(960, 480);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0b0f19";
    ctx.fillRect(0, 0, 960, 480);

    // Metallic chevron frame
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 32, 896, 416);

    const metal = ctx.createLinearGradient(0, 140, 0, 320);
    metal.addColorStop(0, "#f8fafc");
    metal.addColorStop(0.45, "#94a3b8");
    metal.addColorStop(0.55, "#334155");
    metal.addColorStop(1, "#e2e8f0");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 64px Sans";
    const lines = wrapCanvasText(ctx, text.toUpperCase(), 800).slice(0, 3);
    const startY = 235 - ((lines.length - 1) * 38);
    lines.forEach((line, i) => {
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#1e293b";
      ctx.strokeText(line, 480, startY + i * 76);
      ctx.fillStyle = metal;
      ctx.fillText(line, 480, startY + i * 76);
    });

    ctx.fillStyle = "#f59e0b";
    ctx.font = "16px Sans";
    ctx.fillText("MECHA EMBLEM · MAMUN_BOT", 480, 424);

    fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Logo generation failed: ${err.message}`, threadID, messageID);
  }
};
