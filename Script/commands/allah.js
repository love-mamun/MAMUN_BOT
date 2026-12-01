const fs = require("fs-extra");
const path = require("path");
const { fetchImageBuffer, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "allah",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Beautiful Islamic remembrance & calligraphy card",
  commandCategory: "Text gif",
  usages: "allah",
  cooldowns: 4
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID, senderID } = event;
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `allah_${Date.now()}.png`);
  const caption = "🕋 লা ইলাহা ইল্লাল্লাহু মুহাম্মাদুর রাসুলুল্লাহ (সা.) — সুবহানাল্লাহ! 🕌";

  try {
    const prompt = "Islamic golden Arabic calligraphy ALLAH geometric masjid pattern emerald green backdrop high quality art";
    const buf = await fetchImageBuffer(
      `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=800&nologo=true&safe=true`
    );
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: caption, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    const card = await renderQuoteBoardCard({
      title: "সুবহানাল্লাহ · আলহামদুলিল্লাহ · আল্লাহু আকবার",
      subtitle: "MAMUN_BOT Islamic Card",
      text: "আল্লাহ আমাদের সবাইকে ঈমান ও নেক আমলের সাথে জীবন গড়ার তৌফিক দান করুন। আমিন।",
      theme: "board",
      uid: senderID
    });
    fs.writeFileSync(outPath, card);
    return api.sendMessage(
      { body: caption, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  }
};
