const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "wordcount",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Count words, chars & reading time",
  commandCategory: "Dev & Utilities",
  usages: "wordcount <text>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("wordcount", ctx);
};
