const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "roman",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Convert integers <-> Roman numerals",
  commandCategory: "Dev & Utilities",
  usages: "roman <number|roman>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("roman", ctx);
};
