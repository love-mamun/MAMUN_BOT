const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "eidcard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Custom Eid Mubarak Canvas greeting card",
  commandCategory: "Islamic & Calendar",
  usages: "eidcard [name]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("eidcard", ctx);
};
