const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "board",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Write text on a chalkboard",
  commandCategory: "general",
  usages: "board [text]",
  cooldowns: 10
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) return api.sendMessage("Enter the text to write on the board.", threadID, messageID);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const pathImg = path.join(cacheDir, `board_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.imgur.com/Jl7sYMm.jpeg");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 22px Sans";
      ctx.fillStyle = "#FFFFFF";
      const lines = wrapCanvasText(ctx, text, 440);
      ctx.fillText(lines.join("\n"), 85, 100);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: "Classroom Chalkboard",
        subtitle: "Notice Board",
        text,
        theme: "board"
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
    return api.sendMessage(`Failed to render board: ${err.message}`, threadID, messageID);
  }
};