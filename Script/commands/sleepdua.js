const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "sleepdua",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Bedtime and waking up duas",
  commandCategory: "Islamic & Calendar",
  usages: "sleepdua",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("sleepdua", ctx);
};
