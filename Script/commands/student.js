const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, renderQuoteBoardCard, wrapCanvasText } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "student",
  version: "3.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Write a message on the classroom board",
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
  const outPath = path.join(outDir, `student_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://i.ibb.co/yf4yCVh/Picsart-22-08-14-01-57-26-461.jpg");
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.rotate((-11 * Math.PI) / 180);
      ctx.font = "bold 36px Sans";
      ctx.fillStyle = "#000000";
      const lines = wrapCanvasText(ctx, text, 420);
      lines.slice(0, 6).forEach((l, i) => ctx.fillText(l, 50, 580 + i * 44));
      ctx.restore();
      fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
    } else {
      const buf = await renderQuoteBoardCard({
        title: "STUDENT BOARD",
        subtitle: "MAMUN_BOT",
        text,
        theme: "board",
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
