const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, renderQuoteBoardCard, wrapCanvasText } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "yes",
  version: "3.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Comment on the board",
  commandCategory: "Memes",
  usages: "[text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const text = args.join(" ").trim();
  if (!text) {
    return api.sendMessage("বোর্ডে লেখার জন্য কিছু লিখুন! / Enter text for the board.", threadID, messageID);
  }

  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `yes_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.ibb.co/GQbRhkY/Picsart-22-08-14-17-32-11-488.jpg");
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 36px Sans";
      ctx.fillStyle = "#000000";
      const lines = wrapCanvasText(ctx, text, 350);
      lines.slice(0, 6).forEach((l, i) => ctx.fillText(l, 280, 60 + i * 44));
      fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
    } else {
      const buf = await renderQuoteBoardCard({
        title: "YES BOARD",
        subtitle: "MAMUN_BOT",
        text,
        theme: "white",
        uid: senderID
      });
      fs.writeFileSync(outPath, buf);
    }

    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("❌ কার্ড তৈরি করা যায়নি।", threadID, messageID);
  }
};
