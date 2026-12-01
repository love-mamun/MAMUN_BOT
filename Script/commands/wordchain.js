const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "wordchain",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Interactive word chain starter",
  commandCategory: "Games & Trivia",
  usages: "wordchain",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("wordchain", ctx);
};

module.exports.handleReply = async function (ctx) {
  return handleReply("wordchain", ctx);
};
