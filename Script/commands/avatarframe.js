const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "avatarframe",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Royal ring border avatar frame",
  commandCategory: "Canvas Cards",
  usages: "avatarframe [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("avatarframe", ctx);
};
