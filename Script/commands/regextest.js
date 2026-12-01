const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "regextest",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Test regular expressions safely",
  commandCategory: "Dev & Utilities",
  usages: "regextest /pattern/i | text",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("regextest", ctx);
};
