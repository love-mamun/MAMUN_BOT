const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "enrile",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Quote statement card",
  commandCategory: "edit-img",
  usages: "[text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) return api.sendMessage("Enter text to place on the card.", threadID, messageID);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `enrile_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.imgur.com/1plDf6o.png");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "400 48px Sans";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(wrapCanvasText(ctx, text, 600).join("\n"), 500, 450);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: "Statement Card",
        subtitle: "Quote Archive",
        text,
        theme: "slate"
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
    return api.sendMessage(`Failed to generate card: ${err.message}`, threadID, messageID);
  }
};