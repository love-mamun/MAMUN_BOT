const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "dice",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Roll custom dice (e.g. 2d6)",
  commandCategory: "Games & Trivia",
  usages: "dice [NdM]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("dice", ctx);
};
