const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "idcard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Official member ID Canvas card",
  commandCategory: "Canvas Cards",
  usages: "idcard [@mention|role]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("idcard", ctx);
};
