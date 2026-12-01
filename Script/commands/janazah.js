const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "janazah",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Janazah prayer steps and dua",
  commandCategory: "Islamic & Calendar",
  usages: "janazah",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("janazah", ctx);
};
