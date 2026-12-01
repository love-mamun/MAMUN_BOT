module.exports.config = {
  name: "goiadmin",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Polite bilingual auto-reply when the bot admin is mentioned",
  commandCategory: "Other",
  usages: "[on/off]",
  cooldowns: 5
};

const REPLIES = [
  "হ্যালো! আমার বস Al Mamun khan (@hunterking42) এখন ব্যস্ত আছেন। জরুরি কিছু থাকলে মেসেজ দিয়ে রাখুন! 😊",
  "বস Al Mamun khan এখন অফলাইনে আছেন, ফিরেই আপনার মেসেজ দেখবেন ইনশাআল্লাহ। ✨",
  "দয়া করে অপেক্ষা করুন, Al Mamun khan (@hunterking42) ফ্রি হলেই রিপ্লাই দেবেন। 🙏"
];

module.exports.handleEvent = function ({ api, event }) {
  const { senderID, threadID, messageID, mentions } = event;
  const admins = Array.isArray(global.config?.ADMINBOT) ? global.config.ADMINBOT.map(String) : [];
  if (admins.includes(String(senderID))) return;

  const mentionedIds = Object.keys(mentions || {}).map(String);
  if (mentionedIds.some((id) => admins.includes(id))) {
    const msg = REPLIES[Math.floor(Math.random() * REPLIES.length)];
    return api.sendMessage({ body: msg }, threadID, messageID);
  }
};

module.exports.run = async function ({ api, event }) {
  return api.sendMessage(
    "👑 অ্যাডমিনকে মেনশন করলে বট স্বয়ংক্রিয়ভাবে বিনয়ী উত্তর পাঠাবে।",
    event.threadID,
    event.messageID
  );
};
