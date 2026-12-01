const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "achievements",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "View unlocked milestone badges",
  commandCategory: "Economy & Leveling",
  usages: "achievements",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("achievements", ctx);
};
