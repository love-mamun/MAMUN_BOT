const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "scramble",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Unscramble hidden English words",
  commandCategory: "Games & Trivia",
  usages: "scramble",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("scramble", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("scramble", ctx);
};
