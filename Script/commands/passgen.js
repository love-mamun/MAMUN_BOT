const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "passgen",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate strong random password",
  commandCategory: "Dev & Utilities",
  usages: "passgen [length]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("passgen", ctx);
};
