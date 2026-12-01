const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "jummah",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Friday Jummah Sunnah checklist",
  commandCategory: "Islamic & Calendar",
  usages: "jummah",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("jummah", ctx);
};
