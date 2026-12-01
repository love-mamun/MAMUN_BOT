const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "wanted",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Classic SFW Wanted poster card",
  commandCategory: "Canvas Cards",
  usages: "wanted [@mention|reason]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("wanted", ctx);
};
