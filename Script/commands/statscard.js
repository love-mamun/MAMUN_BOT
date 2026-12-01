const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "statscard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Visual member stats & wallet card",
  commandCategory: "Canvas Cards",
  usages: "statscard [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("statscard", ctx);
};
