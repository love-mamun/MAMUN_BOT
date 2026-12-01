const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "squad",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Create or view your group squad tag",
  commandCategory: "Economy & Leveling",
  usages: "squad [create <name>]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("squad", ctx);
};
