const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "quest",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Daily offline quests and coin claim",
  commandCategory: "Economy & Leveling",
  usages: "quest [claim]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("quest", ctx);
};
