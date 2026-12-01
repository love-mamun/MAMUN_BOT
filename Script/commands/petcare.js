const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "petcare",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Feed, play & level up virtual pet",
  commandCategory: "Economy & Leveling",
  usages: "petcare [feed|play|rename]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("petcare", ctx);
};
