const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "tweet",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate a tweet-style card",
  commandCategory: "edit-img",
  usages: "[text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Users }) {
  const { senderID, threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) return api.sendMessage("Enter the post text.", threadID, messageID);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `tweet_${Date.now()}.png`);

  try {
    const authorName = (await Users.getNameUser(senderID).catch(() => "User")) || "User";
    const baseImage = await loadImageSafe("https://imgur.com/FcbMto5.jpeg");
    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "600 54px Sans";
      ctx.fillStyle = "#000000";
      ctx.fillText(wrapCanvasText(ctx, text, 1160).join("\n"), 200, 400);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: authorName,
        subtitle: `@${authorName.toLowerCase().replace(/\s+/g, "")} · Post`,
        text,
        theme: "white",
        uid: senderID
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
    return api.sendMessage(`Failed to render tweet card: ${err.message}`, threadID, messageID);
  }
};