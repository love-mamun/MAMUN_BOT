const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "breakingnews",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Broadcast breaking news headline card",
  commandCategory: "Canvas Cards",
  usages: "breakingnews <headline>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("breakingnews", ctx);
};
