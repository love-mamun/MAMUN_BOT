const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "spinwheel",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Spin wheel across custom options",
  commandCategory: "Games & Trivia",
  usages: "spinwheel [a, b, c]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("spinwheel", ctx);
};
