const moment = require("moment-timezone");

module.exports.config = {
  name: "info2",
  version: "1.0.1",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Bot info.",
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
  const uptime = process.uptime();
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = Math.floor(uptime % 60);
  const date = moment.tz("Asia/Dhaka").format("D/MM/YYYY hh:mm:ss A");

  const body =
    `•┄┅══❁ 𝗕𝗢𝗧 𝗜𝗡𝗙𝗢 ❁══┅┄•\n` +
    `🤖 Bot Name: ${global.config.BOTNAME}\n` +
    `👤 Owner: Al Mamun khan\n` +
    `🌐 Facebook: @hunterking42\n` +
    `🔗 Profile: https://www.facebook.com/hunterking42\n` +
    `📦 GitHub: https://github.com/love-mamun/MAMU\n` +
    `✨ Prefix: ${global.config.PREFIX}\n` +
    `⏱️ Uptime: ${hours}h ${minutes}m ${seconds}s\n` +
    `🕒 Time: ${date}\n` +
    `•┄┅══════════════════┅┄•`;

  return api.sendMessage(body, event.threadID, event.messageID);
};