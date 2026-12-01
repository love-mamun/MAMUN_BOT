const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "rankbar",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Show text progress bar for level",
  commandCategory: "Economy & Leveling",
  usages: "rankbar",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("rankbar", ctx);
};
