const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "friendpass",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Best friends passport graphic card",
  commandCategory: "Canvas Cards",
  usages: "friendpass @mention",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("friendpass", ctx);
};
