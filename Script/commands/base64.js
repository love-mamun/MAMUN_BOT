const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "base64",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Base64 encode and decode text",
  commandCategory: "Dev & Utilities",
  usages: "base64 <encode|decode> <text>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("base64", ctx);
};
