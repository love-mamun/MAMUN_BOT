const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "wuduguide",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Fard and Sunnah steps of Wudu",
  commandCategory: "Islamic & Calendar",
  usages: "wuduguide",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("wuduguide", ctx);
};
