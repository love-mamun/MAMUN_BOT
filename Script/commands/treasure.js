const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "treasure",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "3-chest treasure hunt mini-game",
  commandCategory: "Games & Trivia",
  usages: "treasure",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("treasure", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("treasure", ctx);
};
