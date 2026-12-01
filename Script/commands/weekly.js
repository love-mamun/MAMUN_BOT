const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "weekly",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Claim weekly 1000-coin bonus chest",
  commandCategory: "Economy & Leveling",
  usages: "weekly",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("weekly", ctx);
};
