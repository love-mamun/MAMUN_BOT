const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "carddraw",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "High-card duel against the bot",
  commandCategory: "Games & Trivia",
  usages: "carddraw",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("carddraw", ctx);
};
