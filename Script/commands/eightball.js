const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "eightball",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Magic 8-Ball fortune oracle",
  commandCategory: "Games & Trivia",
  usages: "eightball <question>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("eightball", ctx);
};
