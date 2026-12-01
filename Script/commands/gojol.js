const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "gojol",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Islamic Gojol audio",
  commandCategory: "Hình ảnh",
  usages: "gojol",
  cooldowns: 5
};

const DRIVE_IDS = [
  "1xjyq3BrlW3bGrp8y7eedQSuddCbdvLMN",
  "1ySwrEG6xVqPdY5BcBP8I3YFCUOX4jV9e",
  "1xnht0PdBt9DnLGzW7GmJUTsTIJnxxByo",
  "1yHB48N_wPJnU5uV18KMZOLNqo5NE7L4W",
  "1xpwuubDL_ebjKJhujb-Ee-FikUF92oF6",
  "1yK0A3lyIJoPRp6g3UjNrC31n0yLfc1Ht",
  "1xrwhHLhsdKVAn_9umLfUysCt0S2v5QWe",
  "1yKwewV-oYbn57lGnlACykSD-yt8fOsfT"
];

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID, senderID } = event;
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const id = DRIVE_IDS[Math.floor(Math.random() * DRIVE_IDS.length)];

  try {
    const res = await axios.get(`https://drive.google.com/uc?export=download&id=${id}`, {
      responseType: "arraybuffer",
      timeout: 15000
    });
    const contentType = String(res.headers["content-type"] || "");
    const buf = Buffer.from(res.data);
    if (buf.length > 10000 && !contentType.includes("text/html")) {
      const mp3Path = path.join(outDir, `gojol_${Date.now()}.mp3`);
      fs.writeFileSync(mp3Path, buf);
      return api.sendMessage(
        {
          body: "🌸 ইসলামিক গজল 🎧\nCredit: Al Mamun khan (@hunterking42)",
          attachment: fs.createReadStream(mp3Path)
        },
        threadID,
        () => { if (fs.existsSync(mp3Path)) fs.unlinkSync(mp3Path); },
        messageID
      );
    }
  } catch {
    // Fallback below
  }

  const cardPath = path.join(outDir, `gojol_${Date.now()}.png`);
  const card = await renderQuoteBoardCard({
    title: "ISLAMIC GOJOL",
    subtitle: "Al Mamun khan (@hunterking42)",
    text: "দয়া করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা ইউটিউব থেকে গজল খুঁজতে `/yt gojol` লিখুন।",
    theme: "board",
    uid: senderID
  });
  fs.writeFileSync(cardPath, card);
  return api.sendMessage(
    { body: "🌸 ইসলামিক গজল খুঁজতে `/yt islamic gojol` ব্যবহার করতে পারেন!", attachment: fs.createReadStream(cardPath) },
    threadID,
    () => { if (fs.existsSync(cardPath)) fs.unlinkSync(cardPath); },
    messageID
  );
};
