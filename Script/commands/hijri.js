const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "hijri",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Gregorian to Hijri Islamic date converter",
  commandCategory: "Islamic & Calendar",
  usages: "hijri [YYYY-MM-DD]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("hijri", ctx);
};
