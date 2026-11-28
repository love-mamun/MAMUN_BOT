const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "elon",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "elon [text]",
  commandCategory: "edit-image",
  usages: "elon [text]",
  cooldowns: 10
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) return api.sendMessage("Enter the text to place on the Elon post.", threadID, messageID);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const pathImg = path.join(cacheDir, `elon_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.imgur.com/GGmRov3.png");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "400 32px Sans";
      ctx.fillStyle = "#000000";
      const lines = wrapCanvasText(ctx, text, 1100);
      ctx.fillText(lines.join("\n"), 40, 115);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: "Elon Musk",
        subtitle: "@elonmusk · Post",
        text,
        theme: "white"
      });
    }

    fs.writeFileSync(pathImg, buf);
    return api.sendMessage(
      { attachment: fs.createReadStream(pathImg) },
      threadID,
      () => { try { fs.unlinkSync(pathImg); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to render card: ${err.message}`, threadID, messageID);
  }
};