const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { wrapCanvasText } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "sky",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Cloud sky text banner generator",
  commandCategory: "Utilities",
  usages: "[text]",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  const { threadID, messageID } = event;
  const tip = args.join(" ").trim();
  if (!tip) {
    return api.sendMessage("Please enter text (e.g. sky MAMUN BOT).", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `sky_${Date.now()}.png`);

  try {
    const canvas = createCanvas(960, 480);
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 0, 480);
    grad.addColorStop(0, "#0ea5e9");
    grad.addColorStop(0.6, "#38bdf8");
    grad.addColorStop(1, "#bae6fd");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 480);

    // Soft clouds
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (const [cx, cy, r] of [[150, 120, 64], [210, 110, 78], [275, 130, 56], [710, 350, 70], [785, 340, 88], [855, 360, 62]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(15, 23, 42, 0.25)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 56px Sans";
    const lines = wrapCanvasText(ctx, tip, 820).slice(0, 3);
    const startY = 240 - ((lines.length - 1) * 34);
    lines.forEach((line, idx) => {
      ctx.fillText(line, 480, startY + idx * 68);
    });

    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(15,23,42,0.55)";
    ctx.font = "16px Sans";
    ctx.fillText("Al Mamun khan (@hunterking42)", 480, 444);

    fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
    return api.sendMessage(
      { body: "☁️ Sky Text Banner:", attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to generate sky banner: ${err.message}`, threadID, messageID);
  }
};