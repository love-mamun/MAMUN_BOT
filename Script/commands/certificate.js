const { handleCommand, handleReply } = require("../../utils/offlineCommandRouter");

module.exports.config = {
  name: "certificate",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Certificate of Excellence graphic",
  commandCategory: "Canvas Cards",
  usages: "certificate [@mention|reason]",
  cooldowns: 2
};

module.exports.run = async function (ctx) {
  return handleCommand("certificate", ctx);
};
