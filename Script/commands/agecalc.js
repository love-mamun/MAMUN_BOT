const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "agecalc",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Calculate exact age and total days",
  commandCategory: "Dev & Utilities",
  usages: "agecalc YYYY-MM-DD",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("agecalc", ctx);
};
