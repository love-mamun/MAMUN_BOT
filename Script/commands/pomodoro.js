const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "pomodoro",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Plan a focused Pomodoro session",
  commandCategory: "Dev & Utilities",
  usages: "pomodoro [mins] [task]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("pomodoro", ctx);
};
