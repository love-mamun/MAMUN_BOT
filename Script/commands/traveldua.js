const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "traveldua",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Dua for safe journey (Safar)",
  commandCategory: "Islamic & Calendar",
  usages: "traveldua",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("traveldua", ctx);
};
