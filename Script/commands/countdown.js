const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "countdown",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Calculate days until target date",
  commandCategory: "Dev & Utilities",
  usages: "countdown YYYY-MM-DD [event]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("countdown", ctx);
};
