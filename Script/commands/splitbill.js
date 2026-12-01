const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "splitbill",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Split group restaurant bill + tip",
  commandCategory: "Dev & Utilities",
  usages: "splitbill <total> <people> [tip%]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("splitbill", ctx);
};
