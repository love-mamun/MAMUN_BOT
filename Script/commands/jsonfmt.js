const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "jsonfmt",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Validate and pretty-print JSON",
  commandCategory: "Dev & Utilities",
  usages: "jsonfmt <json>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("jsonfmt", ctx);
};
