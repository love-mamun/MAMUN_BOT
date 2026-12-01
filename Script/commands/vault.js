const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "vault",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Collect 5% daily bank vault interest",
  commandCategory: "Economy & Leveling",
  usages: "vault",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("vault", ctx);
};
