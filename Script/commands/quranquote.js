const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "quranquote",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Curated Quran reflection Canvas card",
  commandCategory: "Islamic & Calendar",
  usages: "quranquote",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("quranquote", ctx);
};
