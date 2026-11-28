const axios = require("axios");
const { askGemini, clearThreadHistory, formatGeminiError } = require("../../utils/gemini");
const { getStore } = require("../../utils/store");

module.exports.config = {
  name: "ai",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Bilingual Gemini AI assistant with photo understanding and thread memory",
  commandCategory: "AI",
  usages: "[prompt | clear | lang bn/en/auto] (or reply to an image)",
  cooldowns: 4
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, type, messageReply } = event;
  const store = getStore();
  const threadCfg = store.getThreadConfig(threadID);

  if (threadCfg.aiEnabled === false) {
    return api.sendMessage(
      "🤖 এই গ্রুপে AI ফিচার বন্ধ আছে। অ্যাডমিন কনসোল থেকে চালু করুন।\n(AI is currently disabled in this thread.)",
      threadID,
      messageID
    );
  }

  const sub = (args[0] || "").toLowerCase();
  if (sub === "clear" || sub === "reset") {
    clearThreadHistory(threadID);
    return api.sendMessage(
      "🧹 এই গ্রুপের AI চ্যাট মেমোরি রিসেট করা হয়েছে।\n(AI conversation history cleared for this thread.)",
      threadID,
      messageID
    );
  }

  if (sub === "lang" && ["bn", "en", "auto"].includes((args[1] || "").toLowerCase())) {
    const nextLang = args[1].toLowerCase();
    store.updateThreadConfig(threadID, { lang: nextLang });
    return api.sendMessage(
      `🌐 ভাষা সেটিং আপডেট হয়েছে: ${nextLang.toUpperCase()}\n(Thread AI language updated to ${nextLang}.)`,
      threadID,
      messageID
    );
  }

  const prompt = args.join(" ").trim();
  const imageParts = [];

  if (type === "message_reply" && messageReply && Array.isArray(messageReply.attachments)) {
    for (const att of messageReply.attachments) {
      if (att && att.type === "photo" && att.url) {
        try {
          const resp = await axios.get(att.url, { responseType: "arraybuffer", timeout: 12000 });
          const mimeType = resp.headers["content-type"] || "image/jpeg";
          imageParts.push({
            mimeType,
            data: Buffer.from(resp.data).toString("base64")
          });
        } catch {
          // Ignore single attachment download failure
        }
      }
    }
  }

  if (!prompt && imageParts.length === 0) {
    return api.sendMessage(
      "🤖 আসসালামু আলাইকুম! প্রশ্ন লিখুন বা কোনো ছবিতে রিপ্লাই দিয়ে `/ai বর্ণনা দাও` লিখুন।\n\nব্যবহার: /ai <প্রশ্ন> | /ai clear | /ai lang bn/en/auto\n(Usage: /ai <question> or reply to an image)",
      threadID,
      messageID
    );
  }

  try {
    const reply = await askGemini({
      prompt,
      threadId: threadID,
      langMode: threadCfg.lang || "auto",
      imageParts
    });
    return api.sendMessage(reply, threadID, messageID);
  } catch (err) {
    return api.sendMessage(formatGeminiError(err), threadID, messageID);
  }
};
