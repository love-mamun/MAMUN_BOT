const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "colorcard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Render Hex/RGB color swatch PNG",
  commandCategory: "Dev & Utilities",
  usages: "colorcard #0284c7",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("colorcard", ctx);
};
