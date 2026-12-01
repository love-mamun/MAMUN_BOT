const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "oddout",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Find the odd word out puzzle",
  commandCategory: "Games & Trivia",
  usages: "oddout",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("oddout", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("oddout", ctx);
};
