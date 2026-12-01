const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "hashgen",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate SHA256/SHA512/MD5 hashes",
  commandCategory: "Dev & Utilities",
  usages: "hashgen [algo] <text>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("hashgen", ctx);
};
