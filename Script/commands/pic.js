const pinCmd = require("./pin");

module.exports.config = {
  name: "pic",
  version: "1.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Safe picture search",
  commandCategory: "Search",
  usages: "[keyword]-[count] (e.g. pic cute cat-4)",
  cooldowns: 3
};

module.exports.run = async function (ctx) {
  return pinCmd.run(ctx);
};