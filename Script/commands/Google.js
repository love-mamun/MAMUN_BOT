const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderGoogleBarCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "googlebar",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Render text in a Google search bar image",
  commandCategory: "edit-img",
  usages: "google [text]",
  cooldowns: 10
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) return api.sendMessage("Enter the text to show on the Google search bar.", threadID, messageID);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const pathImg = path.join(cacheDir, `google_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.imgur.com/GXPQYtT.png");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "400 30px Sans";
      ctx.fillStyle = "#000000";
      const lines = wrapCanvasText(ctx, text, 470);
      ctx.fillText(lines.join("\n"), 580, 646);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderGoogleBarCard(text);
    }

    fs.writeFileSync(pathImg, buf);
    return api.sendMessage(
      { attachment: fs.createReadStream(pathImg) },
      threadID,
      () => { try { fs.unlinkSync(pathImg); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to generate image: ${err.message}`, threadID, messageID);
  }
};