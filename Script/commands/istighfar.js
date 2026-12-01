const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "istighfar",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Sayyidul Istighfar and counter",
  commandCategory: "Islamic & Calendar",
  usages: "istighfar [count]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("istighfar", ctx);
};
