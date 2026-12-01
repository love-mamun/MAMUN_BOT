const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "cricket",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Mini 1-over cricket match simulator",
  commandCategory: "Games & Trivia",
  usages: "cricket",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("cricket", ctx);
};
