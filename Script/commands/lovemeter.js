const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "lovemeter",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Clean bond & appreciation meter",
  commandCategory: "Canvas Cards",
  usages: "lovemeter @mention",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("lovemeter", ctx);
};
