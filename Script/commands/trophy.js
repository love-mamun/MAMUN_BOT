const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "trophy",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Champion gold trophy graphic card",
  commandCategory: "Canvas Cards",
  usages: "trophy [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("trophy", ctx);
};
