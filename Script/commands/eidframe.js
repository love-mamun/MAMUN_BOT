const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "eidframe",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Crescent Eid avatar frame graphic",
  commandCategory: "Canvas Cards",
  usages: "eidframe [@mention]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("eidframe", ctx);
};
