const fs = require("fs-extra");

module.exports.config = {
  name: "setkey",
  version: "1.1.0",
  hasPermssion: 2,
  credits: "Al Mamun khan",
  description: "Update YouTube API key in config.json without crashing process",
  commandCategory: "admin",
  usages: "setkey [key]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args, client }) {
  const newKey = args.join(" ").trim();
  if (!newKey) {
    return api.sendMessage("Please provide a YouTube API key (Note: youtube/video/sing work out of the box without a key).", event.threadID, event.messageID);
  }
  const configPath = (client && client.dirConfig) || (global.client && global.client.configPath);
  if (!configPath || !fs.existsSync(configPath)) {
    return api.sendMessage("❌ config.json path not found.", event.threadID, event.messageID);
  }

  try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    if (!config.video) config.video = {};
    config.video.YOUTUBE_API = newKey;
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), "utf8");
    if (global.config) {
      if (!global.config.video) global.config.video = {};
      global.config.video.YOUTUBE_API = newKey;
    }
    return api.sendMessage("✅ Updated config.video.YOUTUBE_API successfully.", event.threadID, event.messageID);
  } catch (err) {
    return api.sendMessage(`❌ Failed to update YouTube API key: ${err.message}`, event.threadID, event.messageID);
  }
};