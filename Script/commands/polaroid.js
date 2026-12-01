const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "polaroid",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Vintage Polaroid photo frame",
  commandCategory: "Canvas Cards",
  usages: "polaroid [@mention|caption]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("polaroid", ctx);
};
