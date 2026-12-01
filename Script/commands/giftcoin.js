const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "giftcoin",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Send free daily gift coins to friend",
  commandCategory: "Economy & Leveling",
  usages: "giftcoin @friend",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("giftcoin", ctx);
};
