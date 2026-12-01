const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderComparisonMemeCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "drake",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Drake comparison meme generator",
  commandCategory: "Edit-IMG",
  usages: "[text 1] | [text 2]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const parts = args.join(" ").split("|").map((s) => s.trim());
  const topText = parts[0] || "";
  const bottomText = parts[1] || "";
  if (!topText && !bottomText) {
    return api.sendMessage("Format: drake <text 1> | <text 2>", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `drake_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.imgur.com/qmkwLUx.png");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 28px Sans";
      ctx.fillStyle = "#000000";
      ctx.textAlign = "center";
      ctx.fillText(wrapCanvasText(ctx, topText, 440).join("\n"), 464, 129);
      ctx.fillText(wrapCanvasText(ctx, bottomText, 440).join("\n"), 464, 339);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderComparisonMemeCard({
        title: "Drake Meme",
        topLabel: "🙅‍♂️ Nope",
        bottomLabel: "👉 Yes",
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