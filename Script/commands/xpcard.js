const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "xpcard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Render visual XP level Canvas card",
  commandCategory: "Economy & Leveling",
  usages: "xpcard",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("xpcard", ctx);
};
