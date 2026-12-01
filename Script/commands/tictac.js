const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "tictac",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Offline Canvas Tic-Tac-Toe vs Bot",
  commandCategory: "Games & Trivia",
  usages: "tictac",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("tictac", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("tictac", ctx);
};
