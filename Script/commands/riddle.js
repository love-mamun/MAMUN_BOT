const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "riddle",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Bilingual brain-teaser riddle quiz",
  commandCategory: "Games & Trivia",
  usages: "riddle",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("riddle", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("riddle", ctx);
};
