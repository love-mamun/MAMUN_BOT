const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "cipher",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Caesar cipher & ROT13 text tool",
  commandCategory: "Dev & Utilities",
  usages: "cipher [shift] <text>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("cipher", ctx);
};
