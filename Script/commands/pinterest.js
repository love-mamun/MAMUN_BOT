const pinCmd = require("./pin");

module.exports.config = {
  name: "pinterest",
  version: "1.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Safe Pinterest image search",
  commandCategory: "Search",
  usages: "[keyword]-[count] (e.g. pinterest anime sky-4)",
  cooldowns: 3
};

module.exports.run = async function (ctx) {
  return pinCmd.run(ctx);
};