const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "qibla",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Qibla compass bearing calculator",
  commandCategory: "Islamic & Calendar",
  usages: "qibla [city | lat lon]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("qibla", ctx);
};
