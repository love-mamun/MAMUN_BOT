const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "penalty",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Football penalty shootout game",
  commandCategory: "Games & Trivia",
  usages: "penalty [left|center|right]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("penalty", ctx);
};
