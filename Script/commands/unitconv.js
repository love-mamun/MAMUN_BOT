const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "unitconv",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Convert length, weight & temperature",
  commandCategory: "Dev & Utilities",
  usages: "unitconv <val> <from> <to>",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("unitconv", ctx);
};
