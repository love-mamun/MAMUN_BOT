const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "bdaycrown",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Birthday crown celebration frame",
  commandCategory: "Canvas Cards",
  usages: "bdaycrown [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("bdaycrown", ctx);
};
