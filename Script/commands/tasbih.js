const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "tasbih",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Persistent user digital tasbih counter",
  commandCategory: "Islamic & Calendar",
  usages: "tasbih [count]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("tasbih", ctx);
};
