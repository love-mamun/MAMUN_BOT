const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "cpt",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Islamic reflection poster card",
  commandCategory: "poster",
  usages: "[optional caption]",
  cooldowns: 4
};

const CAPTIONS = [
  "ধৈর্য ধরুন, কারণ আল্লাহ ধৈর্যশীলদের সাথে আছেন। (সূরা বাকারা: ১৫৩)",
  "নিশ্চয়ই নামাজ মানুষকে অশ্লীল ও মন্দ কাজ থেকে বিরত রাখে।",
  "কৃতজ্ঞতা প্রকাশ করুন, আল্লাহ আপনার নেয়ামত আরও বাড়িয়ে দেবেন।",
  "দুনিয়া ক্ষণস্থায়ী, আখিরাতই চিরস্থায়ী ঠিকানা।"
];

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const text = args.join(" ").trim() || CAPTIONS[Math.floor(Math.random() * CAPTIONS.length)];
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `cpt_${Date.now()}.png`);

  try {
    const buf = await renderQuoteBoardCard({
      title: "ISLAMIC POSTER",
      subtitle: "Al Mamun khan (@hunterking42)",
      text,
      theme: "board",
      uid: senderID
    });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: `🕌 ${text}`, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage(`🕌 ${text}`, threadID, messageID);
  }
};
