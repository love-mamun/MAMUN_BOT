const fs = require("fs-extra");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "upt",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Show bot uptime and server health status",
  commandCategory: "monitor",
  usages: "[url optional]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const time = process.uptime();
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = Math.floor(time % 60);

  const memMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1);
  const url = event.type === "message_reply" && event.messageReply ? event.messageReply.body : args.join(" ");
  const hasUrl = /https?:\/\/[^\s]+/i.test(url || "");

  let extra = "";
  if (hasUrl) {
    const axios = require("axios");
    const targetUrl = (url.match(/https?:\/\/[^\s]+/i) || [])[0];
    const start = Date.now();
    try {
      const res = await axios.get(targetUrl, { timeout: 8000 });
      extra = `\n🔗 Checked: ${targetUrl}\n✅ Status: HTTP ${res.status} (${Date.now() - start}ms)`;
    } catch (err) {
      extra = `\n🔗 Checked: ${targetUrl}\n⚠️ Status: ${err.message}`;
    }
  }

  const body = `╭•┄┅═══❁🌺❁═══┅┄•╮
🕧 𝗨𝗣𝗧𝗜𝗠𝗘 & 𝗛𝗘𝗔𝗟𝗧𝗛 🕧
╰•┄┅═══❁🌺❁═══┅┄•╯

⏱️ Online: ${hours}h ${minutes}m ${seconds}s
💾 Memory RSS: ${memMb} MB
🤖 Owner: Al Mamun khan (@hunterking42)${extra}`;

  const banner = getBrandBannerPath();
  if (banner && fs.existsSync(banner)) {
    return api.sendMessage(
      { body, attachment: fs.createReadStream(banner) },
      event.threadID,
      event.messageID
    );
  }
  return api.sendMessage(body, event.threadID, event.messageID);
};
