const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "adhkar",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Morning and evening adhkar guide",
  commandCategory: "Islamic & Calendar",
  usages: "adhkar",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("adhkar", ctx);
};
