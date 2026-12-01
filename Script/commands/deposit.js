const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "deposit",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Deposit wallet coins into bank",
  commandCategory: "Economy & Leveling",
  usages: "deposit <amount|all>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("deposit", ctx);
};
