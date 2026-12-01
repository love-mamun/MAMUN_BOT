const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderComparisonMemeCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "password",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Weak vs Strong password meme card",
  commandCategory: "GAME",
  usages: "[weak text] | [strong text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const parts = args.join(" ").split("|").map((s) => s.trim());
  const topText = parts[0] || "";
  const bottomText = parts[1] || "";
  if (!topText && !bottomText) {
    return api.sendMessage("Format: password <weak text> | <strong text>", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `password_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.imgur.com/QkddlpG.png");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 28px Sans";
      ctx.fillStyle = "#000000";
      ctx.textAlign = "center";
      ctx.fillText(wrapCanvasText(ctx, topText, 440).join("\n"), 320, 129);
      ctx.fillText(wrapCanvasText(ctx, bottomText, 440).join("\n"), 330, 380);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderComparisonMemeCard({
        title: "Password Check",
        topLabel: "🔓 Weak Password",
        bottomLabel: "🔐 Strong Password",
        topText,
        bottomText
      });
    }

    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to generate meme: ${err.message}`, threadID, messageID);
  }
};