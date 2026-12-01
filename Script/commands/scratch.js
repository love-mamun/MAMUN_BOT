const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "scratch",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Scratch a 50-coin luck ticket",
  commandCategory: "Economy & Leveling",
  usages: "scratch",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("scratch", ctx);
};
