const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "pollcard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Visual poll bar-chart PNG card",
  commandCategory: "Canvas Cards",
  usages: "pollcard Question | A:40 | B:60",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("pollcard", ctx);
};
