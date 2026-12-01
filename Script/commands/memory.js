const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "memory",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Reverse emoji sequence memory test",
  commandCategory: "Games & Trivia",
  usages: "memory",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("memory", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("memory", ctx);
};
