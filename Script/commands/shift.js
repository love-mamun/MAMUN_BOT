const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "shift",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Complete a work shift for coins",
  commandCategory: "Economy & Leveling",
  usages: "shift",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("shift", ctx);
};
