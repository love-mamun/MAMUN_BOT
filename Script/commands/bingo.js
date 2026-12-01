const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "bingo",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate offline 5x5 Bingo card PNG",
  commandCategory: "Games & Trivia",
  usages: "bingo",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("bingo", ctx);
};
