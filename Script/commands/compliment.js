const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "compliment",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Positive encouragement graphic card",
  commandCategory: "Canvas Cards",
  usages: "compliment [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("compliment", ctx);
};
