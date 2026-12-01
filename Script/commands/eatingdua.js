const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "eatingdua",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Duas before and after meals",
  commandCategory: "Islamic & Calendar",
  usages: "eatingdua",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("eatingdua", ctx);
};
