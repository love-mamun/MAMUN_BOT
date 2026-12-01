const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "bmi",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Calculate Body Mass Index",
  commandCategory: "Dev & Utilities",
  usages: "bmi <kg> <cm>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("bmi", ctx);
};
