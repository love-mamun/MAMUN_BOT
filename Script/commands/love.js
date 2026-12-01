const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "love",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Wholesome love quote & story video",
  commandCategory: "M H BD",
  usages: "love",
  cooldowns: 5
};

const DRIVE_IDS = [
  "1QYWcqg1ijPhtNVlIzDqluKft-jDG22cW",
  "1Qcmn9WNHtm_JWQOpEZ1qExa5SffoEjji",
  "1Q9rvj5eJblhxEBznqGELP3DRLywzOGA6",
  "1Q9PfN8ZWd8W7YZGAqSxmXVedj-5zN42_",
  "1QWCNSSo_zbZF3Ypfl9rme50_Vgtc1Uhb",
  "1QOXQydrqA0RV3z_nD4s4OYuxW8hmpDGF",
  "1QPLCEvrfSALGdZ8pNjAEvmeor4AdB72G",
  "1QLoecfZzW5UJSbuiJKs0ARudeToKTn11",
  "1QV8coP5g26qyJGB-rljHeWYwSwnsQuSu",
  "1QTWryt4tlhIMa9NJkOlHHdNdBiodFhc9",
  "1QFyKjvumAPH9FlLweTMRN2pWDEfD5HN4"
];

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID, senderID } = event;
  const caption =
    "•┄┅════❁🌺❁════┅┄•\n" +
    "প্রকৃত ভালোবাসা মানে সম্মান, বিশ্বাস আর পবিত্র সম্পর্ক। 🌸✨\n" +
    "•┄┅════❁🌺❁════┅┄•";

  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const id = DRIVE_IDS[Math.floor(Math.random() * DRIVE_IDS.length)];

  try {
    const res = await axios.get(`https://drive.google.com/uc?export=download&id=${id}`, {
      responseType: "arraybuffer",
      timeout: 12000
    });
    const contentType = String(res.headers["content-type"] || "");
    const buf = Buffer.from(res.data);
    if (buf.length > 10000 && !contentType.includes("text/html")) {
      const vidPath = path.join(outDir, `love_${Date.now()}.mp4`);
      fs.writeFileSync(vidPath, buf);
      return api.sendMessage(
        { body: caption, attachment: fs.createReadStream(vidPath) },
        threadID,
        () => { if (fs.existsSync(vidPath)) fs.unlinkSync(vidPath); },
        messageID
      );
    }
  } catch {
    // Fall back to clean quote card
  }

  const cardPath = path.join(outDir, `love_card_${Date.now()}.png`);
  const card = await renderQuoteBoardCard({
    title: "LOVE & RESPECT",
    subtitle: "Al Mamun khan (@hunterking42)",
    text: "প্রকৃত ভালোবাসা মানে একে অপরের প্রতি সম্মান, যত্ন আর বিশ্বাস।",
    theme: "gold",
    uid: senderID
  });
  fs.writeFileSync(cardPath, card);
  return api.sendMessage(
    { body: caption, attachment: fs.createReadStream(cardPath) },
    threadID,
    () => { if (fs.existsSync(cardPath)) fs.unlinkSync(cardPath); },
    messageID
  );
};