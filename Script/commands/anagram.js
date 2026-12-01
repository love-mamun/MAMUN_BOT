const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "anagram",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Anagram checker and word mixer",
  commandCategory: "Games & Trivia",
  usages: "anagram <w1 | w2>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("anagram", ctx);
};
