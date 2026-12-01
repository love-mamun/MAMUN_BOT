const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "catalog",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Browse offline badge & title shop",
  commandCategory: "Economy & Leveling",
  usages: "catalog",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("catalog", ctx);
};
