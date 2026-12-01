const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "termcard",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Developer terminal snippet PNG card",
  commandCategory: "Canvas Cards",
  usages: "termcard <code>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("termcard", ctx);
};
