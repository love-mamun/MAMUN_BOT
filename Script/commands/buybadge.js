const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "buybadge",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Buy a profile badge with coins",
  commandCategory: "Economy & Leveling",
  usages: "buybadge <id>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("buybadge", ctx);
};
