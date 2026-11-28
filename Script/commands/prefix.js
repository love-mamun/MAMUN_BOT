const moment = require("moment-timezone");

module.exports.config = {
  name: "prefix",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "send bot prefix",
  commandCategory: "no prefix",
  usages: "prefix",
  cooldowns: 5
};

module.exports.handleEvent = async function ({ api, event }) {
  const body = (event.body || "").trim().toLowerCase();
  if (body === "prefix") {
    const threadSetting = global.data.threadData.get(parseInt(event.threadID)) || {};
    const groupPrefix = threadSetting.PREFIX || global.config.PREFIX;
    const time = moment.tz("Asia/Dhaka").format("HH:mm:ss | D/MM/YYYY");
    const msg =
      `╔══════𝗣𝗥𝗘𝗙𝗜𝗫══════╗\n` +
      `┃ 𝗕𝗼𝘁 𝗡𝗮𝗺𝗲: ${global.config.BOTNAME}\n` +
      `┃ 𝗢𝘄𝗻𝗲𝗿: Al Mamun khan (@hunterking42)\n` +
      `┃ 𝗦𝘆𝘀𝘁𝗲𝗺 𝗣𝗿𝗲𝗳𝗶𝘅: ${global.config.PREFIX}\n` +
      `┃ 𝗚𝗿𝗼𝘂𝗽 𝗣𝗿𝗲𝗳𝗶𝘅: ${groupPrefix}\n` +
      `┃ 𝗖𝗼𝗺𝗺𝗮𝗻𝗱𝘀: ${global.client.commands.size}\n` +
      `┃ 𝗧𝗶𝗺𝗲: ${time}\n` +
      `╚══════════════════╝`;
    return api.sendMessage(msg, event.threadID, event.messageID);
  }
};

module.exports.run = async function ({ api, event }) {
  return this.handleEvent({ api, event: { ...event, body: "prefix" } });
};
