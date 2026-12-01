const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "ramadan",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Ramadan Niyyah and Iftar duas",
  commandCategory: "Islamic & Calendar",
  usages: "ramadan",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("ramadan", ctx);
};
