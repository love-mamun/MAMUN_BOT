const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "iqtest",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Logic & pattern IQ challenge",
  commandCategory: "Games & Trivia",
  usages: "iqtest",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("iqtest", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("iqtest", ctx);
};
