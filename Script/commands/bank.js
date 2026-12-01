const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "bank",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "View wallet cash & bank vault",
  commandCategory: "Economy & Leveling",
  usages: "bank",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("bank", ctx);
};
