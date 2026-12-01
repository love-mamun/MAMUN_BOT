const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "zakat",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "2.5% Zakat and Nisab calculator",
  commandCategory: "Islamic & Calendar",
  usages: "zakat <wealth> [nisab]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("zakat", ctx);
};
