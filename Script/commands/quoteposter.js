const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "quoteposter",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Editorial quote poster Canvas card",
  commandCategory: "Canvas Cards",
  usages: "quoteposter <quote>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("quoteposter", ctx);
};
