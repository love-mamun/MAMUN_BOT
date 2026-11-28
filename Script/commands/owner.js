module.exports.config = {
  name: "owner",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Show bot owner information",
  commandCategory: "system",
  usages: "",
  cooldowns: 5,
  dependencies: {
    "request": "",
    "fs-extra": "",
    "axios": ""
  }
};

module.exports.run = async function ({ api, event }) {
  const moment = require("moment-timezone");
  const uptime = process.uptime();
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = Math.floor(uptime % 60);
  const now = moment.tz("Asia/Dhaka").format("D/MM/YYYY hh:mm:ss A");

  const message =
    `=== 𝗢𝗪𝗡𝗘𝗥 𝗜𝗡𝗙𝗢 ===\n` +
    `👤 𝗢𝘄𝗻𝗲𝗿 : Al Mamun khan\n` +
    `🌐 𝗙𝗮𝗰𝗲𝗯𝗼𝗼𝗸 : @hunterking42\n` +
    `🔗 𝗟𝗶𝗻𝗸 : https://www.facebook.com/hunterking42\n` +
    `📧 𝗘𝗺𝗮𝗶𝗹 : almamunking72@gmail.com\n` +
    `⏱️ 𝗨𝗽𝘁𝗶𝗺𝗲 : ${hours}h ${minutes}m ${seconds}s\n` +
    `🕒 𝗧𝗶𝗺𝗲 : ${now}`;

  return api.sendMessage(message, event.threadID, event.messageID);
};