const gemini = require("../../utils/gemini");

module.exports.config = {
  name: "gpt",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  usePrefix: false,
  description: "Ask Gemini-powered AI assistant",
  commandCategory: "General",
  usages: "gpt [question]",
  cooldowns: 2
};

module.exports.run = async ({ api, event, args }) => {
  const question =
    args.join(" ").trim() ||
    (event.messageReply && event.messageReply.body ? event.messageReply.body.trim() : "");

  if (!question) {
    return api.sendMessage("আপনার প্রশ্নটি gpt লিখে অ্যাড করুন: 📝", event.threadID, event.messageID);
  }

  try {
    const answer = await gemini.generateText(question, {
      systemInstruction: "You are a helpful, concise bilingual Bangla and English assistant for MAMUN_BOT."
    });
    return api.sendMessage(
      `${global.config.BOTNAME || "MAMUN_BOT"}\n🤖 𝗔𝗻𝘀𝘄𝗲𝗿:\n\n${answer}`,
      event.threadID,
      event.messageID
    );
  } catch (error) {
    return api.sendMessage(
      `⚠️ AI could not answer right now: ${error.message}`,
      event.threadID,
      event.messageID
    );
  }
};