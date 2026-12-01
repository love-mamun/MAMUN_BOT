const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "sunnah",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Daily Sunnah habit reminder",
  commandCategory: "Islamic & Calendar",
  usages: "sunnah",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("sunnah", ctx);
};
