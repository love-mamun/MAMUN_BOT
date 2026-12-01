const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "streak",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Claim daily streak coins & XP",
  commandCategory: "Economy & Leveling",
  usages: "streak",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("streak", ctx);
};
