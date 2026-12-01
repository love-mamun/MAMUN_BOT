const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "retrocard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Retro arcade gamer frame card",
  commandCategory: "Canvas Cards",
  usages: "retrocard [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("retrocard", ctx);
};
