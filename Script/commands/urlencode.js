const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "urlencode",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "URL percent-encode and decode",
  commandCategory: "Dev & Utilities",
  usages: "urlencode <encode|decode> <text>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("urlencode", ctx);
};
