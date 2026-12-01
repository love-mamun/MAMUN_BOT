const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "masjiddua",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Duas entering and leaving Masjid",
  commandCategory: "Islamic & Calendar",
  usages: "masjiddua",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("masjiddua", ctx);
};
