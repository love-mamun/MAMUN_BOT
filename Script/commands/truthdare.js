const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "truthdare",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Clean SFW Truth or Dare prompt",
  commandCategory: "Games & Trivia",
  usages: "truthdare [truth|dare]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("truthdare", ctx);
};
