const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "richlist",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "View richest members leaderboard",
  commandCategory: "Economy & Leveling",
  usages: "richlist",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("richlist", ctx);
};
