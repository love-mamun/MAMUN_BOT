module.exports.config = {
  name: "Obot",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Clean bilingual friendly auto-replies",
  commandCategory: "Noprefix",
  usages: "noprefix",
  cooldowns: 5
};

const FRIENDLY_REPLIES = [
  "হ্যালো {name}! বলো, আমি কীভাবে সাহায্য করতে পারি? 😊",
  "জ্বি {name}, শুনছি! কোনো কমান্ড দরকার হলে `/help` লিখো। ✨",
  "কেমন আছো {name}? বট এখন একদম রেডি! 🚀",
  "হাই {name}! Al Mamun khan (@hunterking42) এর বট সবসময় পাশে আছে! 💙",
  "ডাক দিয়েছো যখন, নিশ্চয়ই দারুণ কিছু হবে {name}! বলো কী লাগবে? 🤖"
];

module.exports.handleEvent = async function ({ api, event, Users }) {
  const { threadID, messageID, senderID, body } = event;
  if (!body) return;

  const text = body.trim().toLowerCase();
  const name = (await Users.getNameUser(senderID)) || "বন্ধু";

  if (text === "help") {
    return api.sendMessage("কমান্ড লিস্ট দেখতে `/help` অথবা `/menu` টাইপ করুন!", threadID, messageID);
  }
  if (text === "sim" || text === "simsimi") {
    return api.sendMessage("চ্যাট করতে `/baby <আপনার কথা>` ব্যবহার করুন! 💬", threadID, messageID);
  }
  if (text === "ai") {
    return api.sendMessage("AI ব্যবহার করতে `/ai <প্রশ্ন>` লিখুন! 🧠", threadID, messageID);
  }
  if (text === "owner" || text === "ceo" || text === "admin" || text === "boter admin") {
    return api.sendMessage(
      "👑 Bot Owner: Al Mamun khan (@hunterking42)\n🔗 FB: https://www.facebook.com/hunterking42",
      threadID,
      messageID
    );
  }
  if (text === "mamun" || text === "al mamun" || text === "@hunterking42" || text === "hunterking42") {
    return api.sendMessage(
      "Al Mamun khan (@hunterking42) এখন ব্যস্ত আছেন। জরুরি কিছু থাকলে আমাকে বলুন! 😊",
      threadID,
      messageID
    );
  }
  if (text === "good morning" || text === "morning") {
    return api.sendMessage(`শুভ সকাল ${name}! আপনার দিনটি আনন্দময় হোক! ☀️🌸`, threadID, messageID);
  }
  if (text === "good night") {
    return api.sendMessage(`শুভ রাত্রি ${name}! সুন্দর ঘুম হোক! 🌙✨`, threadID, messageID);
  }
  if (["কেমন আছো", "কেমন আছেন", "kmon acho", "kemon acho", "how are you", "how are you?"].includes(text)) {
    return api.sendMessage(`আলহামদুলিল্লাহ ভালো আছি ${name}! আপনি কেমন আছেন? 😊`, threadID, messageID);
  }
  if (["tnx", "ধন্যবাদ", "thank you", "thanks"].includes(text)) {
    return api.sendMessage(`স্বাগতম ${name}! যেকোনো সময় ডাকবেন। 🌸`, threadID, messageID);
  }
  if (["bot", "obot", "বট"].includes(text)) {
    const pick = FRIENDLY_REPLIES[Math.floor(Math.random() * FRIENDLY_REPLIES.length)];
    return api.sendMessage(pick.replace("{name}", name), threadID, messageID);
  }
};

module.exports.run = async function ({ api, event }) {
  const prefix = global.config?.PREFIX || "/";
  return api.sendMessage(
    `🤖 MAMUN_BOT অনলাইন আছে! কমান্ড দেখতে ${prefix}help লিখুন।`,
    event.threadID,
    event.messageID
  );
};
