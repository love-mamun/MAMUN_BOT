const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "withdraw",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Withdraw coins from bank vault",
  commandCategory: "Economy & Leveling",
  usages: "withdraw <amount|all>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("withdraw", ctx);
};
