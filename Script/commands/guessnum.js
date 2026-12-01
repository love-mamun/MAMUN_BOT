const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "guessnum",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Guess a secret number 1-100",
  commandCategory: "Games & Trivia",
  usages: "guessnum",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("guessnum", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("guessnum", ctx);
};
