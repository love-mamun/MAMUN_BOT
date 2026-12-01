const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "worldclock",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Offline international multi-city clock",
  commandCategory: "Dev & Utilities",
  usages: "worldclock",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("worldclock", ctx);
};
