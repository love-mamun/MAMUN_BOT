const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, renderQuoteBoardCard, wrapCanvasText } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "sefuda",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Comment on the viral meme board",
  commandCategory: "edit-img",
  usages: "[text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const text = args.join(" ").trim();
  if (!text) {
    return api.sendMessage("বোর্ডে লেখার জন্য কিছু লিখুন! / Enter the comment text.", threadID, messageID);
  }

  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `sefuda_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.postimg.cc/W3pxb1Xg/Pics-Art-08-14-11-06-32.jpg");
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 42px Sans";
      ctx.fillStyle = "#000000";
      const lines = wrapCanvasText(ctx, text, 1120);
      lines.slice(0, 6).forEach((l, i) => ctx.fillText(l, 60, 165 + i * 52));
      fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
    } else {
      const buf = await renderQuoteBoardCard({
        title: "MEME BOARD",
        subtitle: "Sefuda Card",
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