const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "baseconv",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Binary/Octal/Decimal/Hex converter",
  commandCategory: "Dev & Utilities",
  usages: "baseconv <num> [base]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("baseconv", ctx);
};
