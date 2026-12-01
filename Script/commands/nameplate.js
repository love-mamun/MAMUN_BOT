const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "nameplate",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Gold custom nameplate banner PNG",
  commandCategory: "Canvas Cards",
  usages: "nameplate <name>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("nameplate", ctx);
};
