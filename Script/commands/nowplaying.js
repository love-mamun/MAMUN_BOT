const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "nowplaying",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Music player album graphic card",
  commandCategory: "Canvas Cards",
  usages: "nowplaying <song | artist>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("nowplaying", ctx);
};
