const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "studydua",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Dua for knowledge and exams",
  commandCategory: "Islamic & Calendar",
  usages: "studydua",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("studydua", ctx);
};
