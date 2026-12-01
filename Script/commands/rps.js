const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "rps",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Rock Paper Scissors vs bot",
  commandCategory: "Games & Trivia",
  usages: "rps <rock|paper|scissors>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("rps", ctx);
};
