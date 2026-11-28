module.exports.config = {
  name: "github",
  version: "1.0.1",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Show GitHub repository and owner details",
  commandCategory: "system",
  usages: "github",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  return api.sendMessage(
    `🔗 GitHub: https://github.com/love-mamun/MAMU\n👤 Owner: Al Mamun khan (@hunterking42)\n🌐 Facebook: https://www.facebook.com/hunterking42`,
    event.threadID,
    event.messageID
  );
};