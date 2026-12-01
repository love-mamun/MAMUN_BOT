const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "welcomecard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Offline welcome graphic banner",
  commandCategory: "Canvas Cards",
  usages: "welcomecard [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("welcomecard", ctx);
};
