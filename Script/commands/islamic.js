const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "islamick",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Random Islamic video & reminder",
  commandCategory: "Random video",
  usages: "islamick",
  cooldowns: 4
};

const QUOTES = [
  "🌻 মানুষ সুখ-শান্তি খুঁজে বেড়ায়, অথচ প্রকৃত শান্তি রয়েছে আল্লাহর স্মরণ ও ইবাদতে।\nআল্লাহ আমাদের সবাইকে নেক আমল করার তৌফিক দান করুন। আমিন।",
  "🕌 নিশ্চয়ই কষ্টের সাথেই রয়েছে স্বস্তি। (সূরা ইনশিরাহ: ৬)",
  "🤲 হে আল্লাহ, আমাদের অন্তরকে ঈমানের আলোয় আলোকিত করুন এবং সঠিক পথে পরিচালিত করুন।"
];

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID } = event;
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

  try {
    const apiRes = await axios.get("https://shaonproject.vercel.app/video/status", { timeout: 8000 });
    const mediaUrl = apiRes.data?.data || apiRes.data?.url;
    if (mediaUrl && /^https?:\/\//i.test(mediaUrl)) {
      const vidRes = await axios.get(mediaUrl, { responseType: "arraybuffer", timeout: 15000 });
      const buf = Buffer.from(vidRes.data);
      if (buf.length > 10000) {
        const vidPath = path.join(outDir, `islamic_${Date.now()}.mp4`);
        fs.writeFileSync(vidPath, buf);
        return api.sendMessage(
          {
            body: `╭──────•◈•───────╮\n${quote}\n\n𝗠𝗔𝗗𝗘 𝗕𝗬: Al Mamun khan (@hunterking42)\n╰──────•◈•───────╯`,
            attachment: fs.createReadStream(vidPath)
          },
          threadID,
          () => { if (fs.existsSync(vidPath)) fs.unlinkSync(vidPath); },
          messageID
        );
      }
    }
  } catch {
    // Fall back to Canvas Islamic reminder card
  }

  const cardPath = path.join(outDir, `islamic_${Date.now()}.png`);
  const card = await renderQuoteBoardCard({
    title: "ISLAMIC REMINDER",
    subtitle: "Al Mamun khan (@hunterking42)",
    text: quote,
    theme: "board"
  });
  fs.writeFileSync(cardPath, card);
  return api.sendMessage(
    { body: quote, attachment: fs.createReadStream(cardPath) },
    threadID,
    () => { if (fs.existsSync(cardPath)) fs.unlinkSync(cardPath); },
    messageID
  );
};