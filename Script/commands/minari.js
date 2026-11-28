module.exports.config = {
  name: "minari",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Talk with AI Minari",
  commandCategory: "Ai - chatbot",
  usages: "[text/message/chat]",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  const Chatbot = require("discord-chatbot");
  if (!args[0] && event.type !== "message_reply") {
    return api.sendMessage("Please enter a message!", event.threadID, event.messageID);
  }

  const mess =
    event.type === "message_reply" && event.messageReply && event.messageReply.body
      ? event.messageReply.body
      : args.join(" ");
  if (!mess) {
    return api.sendMessage("Please enter a message!", event.threadID, event.messageID);
  }

  const chatbot = new Chatbot({ name: "Minari", gender: "Neutral" });
  const res = await chatbot.chat(mess).catch(() => null);
  if (!res) {
    return api.sendMessage("Minari is resting right now. Please try again shortly.", event.threadID, event.messageID);
  }

  const text = String(res)
    .replace(/Priyansh(?:\s+Rajput)?/gi, "Al Mamun khan (@hunterking42)")
    .replace(/Boku no Pico/gi, "Your Name (Kimi no Na wa)");

  return api.sendMessage(text, event.threadID, event.messageID);
};