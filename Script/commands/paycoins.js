const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "paycoins",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Transfer coins to a group friend",
  commandCategory: "Economy & Leveling",
  usages: "paycoins @friend <amount>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("paycoins", ctx);
};
