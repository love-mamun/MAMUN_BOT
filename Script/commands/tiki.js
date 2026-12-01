const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "tiki",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Write words on a presentation board",
  commandCategory: "Tools",
  usages: "tiki [text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) return api.sendMessage("Enter content to display on the board.", threadID, messageID);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `tiki_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://imgur.com/nqUIi2S.png");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 42px Sans";
      ctx.fillStyle = "#FFCC33";
      ctx.fillText(wrapCanvasText(ctx, text, 900).join("\n"), 625, 430);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: "Presentation Board",
        subtitle: "Highlight Note",
        text,
        theme: "gold"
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
