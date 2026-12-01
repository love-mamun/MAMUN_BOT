const axios = require("axios");

const NSFW_BLOCK = /\b(porn|xxx|hentai|nsfw|nude|sex|sexy|fuck|bitch|slut|whore|dick|cock|pussy|boobs|vagina|penis|চোদ|মাগী|খানকি|রেন্ডি|বেশ্যা)\b/i;

module.exports.config = {
  name: "teach",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Teach the bilingual chatbot new replies (Question => Answer)",
  commandCategory: "Teach - chat",
  usages: "[question] => [answer]",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const raw = args.join(" ").trim();
  if (!raw || !raw.includes("=>")) {
    return api.sendMessage(
      "সঠিক নিয়ম: `teach প্রশ্ন => উত্তর`\nExample: `teach kemon acho => আলহামদুলিল্লাহ ভালো আছি!`",
      threadID,
      messageID
    );
  }

  if (NSFW_BLOCK.test(raw)) {
    return api.sendMessage("⚠️ অশ্লীল বা ১৮+ কথা শেখানো যাবে না।", threadID, messageID);
  }

  const [qRaw, ...aParts] = raw.split("=>");
  const question = String(qRaw || "").trim().toLowerCase();
  const answer = aParts.join("=>").trim();

  if (!question || answer.length < 2) {
    return api.sendMessage("❌ প্রশ্ন এবং উত্তর সঠিকভাবে লিখুন (`প্রশ্ন => উত্তর`)।", threadID, messageID);
  }

  try {
    const base = await axios.get(
      "https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json",
      { timeout: 6000 }
    );
    const apiBase = base.data?.api;
    if (!apiBase) throw new Error("API unavailable");

    const res = await axios.get(
      `${apiBase}/baby?teach=${encodeURIComponent(question)}&reply=${encodeURIComponent(answer)}&senderID=${senderID}`,
      { timeout: 8000 }
    );
    return api.sendMessage(
      `✅ শেখানো সম্পন্ন হয়েছে!\n• প্রশ্ন: ${question}\n• উত্তর: ${answer}\n${res.data?.message || ""}`,
      threadID,
      messageID
    );
  } catch {
    return api.sendMessage("❌ এই মুহূর্তে Teach সার্ভার ব্যস্ত আছে, পরে আবার চেষ্টা করুন।", threadID, messageID);
  }
};
