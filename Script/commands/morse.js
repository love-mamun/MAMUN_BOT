const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "morse",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Encode and decode Morse code",
  commandCategory: "Dev & Utilities",
  usages: "morse <encode|decode> <text>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("morse", ctx);
};
