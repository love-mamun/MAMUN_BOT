const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "equipbadge",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Equip an owned badge title",
  commandCategory: "Economy & Leveling",
  usages: "equipbadge <name>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("equipbadge", ctx);
};
