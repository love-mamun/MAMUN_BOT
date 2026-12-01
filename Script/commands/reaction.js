const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "reaction",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Timed fast-typing challenge",
  commandCategory: "Games & Trivia",
  usages: "reaction",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("reaction", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("reaction", ctx);
};
