module.exports.config = {
  name: "gitlink",
  version: "1.1.1",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Get bot repository link",
  commandCategory: "system",
  usages: "gitlink",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  return api.sendMessage(
    `📦 Repository: https://github.com/love-mamun/MAMU.git\n👤 Owner: Al Mamun khan (@hunterking42)\n🔗 FB: https://www.facebook.com/hunterking42`,
    event.threadID,
    event.messageID
  );
};
