const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "emicalc",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Calculate monthly loan EMI & interest",
  commandCategory: "Dev & Utilities",
  usages: "emicalc <principal> <rate%> <months>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("emicalc", ctx);
};
