const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "salahguide",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "5 daily prayers Rakaat reference",
  commandCategory: "Islamic & Calendar",
  usages: "salahguide",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("salahguide", ctx);
};
