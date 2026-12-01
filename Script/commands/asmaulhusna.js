const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "asmaulhusna",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "99 Names of Allah (Bangla & English)",
  commandCategory: "Islamic & Calendar",
  usages: "asmaulhusna [1-38]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("asmaulhusna", ctx);
};
