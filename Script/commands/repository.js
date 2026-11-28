module.exports.config = {
  name: "repository",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Get bot repository and owner Facebook link",
  commandCategory: "system",
  usages: "repository",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  return api.sendMessage(
    `📦 Repository: https://github.com/love-mamun/MAMU\n👤 Owner: Al Mamun khan (@hunterking42)\n🔗 Facebook: https://www.facebook.com/hunterking42`,
    event.threadID,
    event.messageID
  );
};