const moment = require("moment-timezone");

module.exports.config = {
  name: "botinfo",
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
    `╭──────•◈•──────╮\n` +
    `» Al Mamun khan Bot «\n\n` +
    `🥳 𝗨𝗣𝗧𝗜𝗠𝗘: ${hours}h ${minutes}m ${seconds}s\n` +
    `📅 𝗗𝗔𝗧𝗘 & 𝗧𝗜𝗠𝗘: ${date}\n` +
    `🌸 𝗣𝗥𝗘𝗙𝗜𝗫: ${global.config.PREFIX}\n` +
    `⚡ 𝗕𝗢𝗧 𝗜𝗦 𝗥𝗨𝗡𝗡𝗜𝗡𝗚 ⚡\n` +
    `👤 𝗢𝗪𝗡𝗘𝗥: Al Mamun khan (@hunterking42)\n` +
    `🔗 𝗙𝗔𝗖𝗘𝗕𝗢𝗢𝗞: https://www.facebook.com/hunterking42\n` +
    `╰──────•◈•──────╯`;

  return api.sendMessage(body, event.threadID, event.messageID);
};