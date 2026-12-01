const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "tools",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Quick overview of helpful bot utilities",
  commandCategory: "Admin-bot system",
  usages: "tools",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  const prefix = global.config?.PREFIX || "/";
  const body = [
    "🛠️ 𝗠𝗔𝗠𝗨𝗡_𝗕𝗢𝗧 𝗨𝗧𝗜𝗟𝗜𝗧𝗜𝗘𝗦 & 𝗧𝗢𝗢𝗟𝗦 🛠️",
    `• ${prefix}youtube / ${prefix}video — YouTube Audio & Video Search/Download`,
    `• ${prefix}ai / ${prefix}gemini — Smart Bilingual AI Chat`,
    `• ${prefix}pin / ${prefix}flux — SFW Image Search & AI Art`,
    `• ${prefix}ss <url> — Safe Website Screenshot`,
    `• ${prefix}weather <city> — Live Weather Report`,
    `• ${prefix}ajan / ${prefix}namaz — Daily Prayer Timings`,
    `• ${prefix}stats — Group Activity & Economy Leaderboard`,
    `• ${prefix}upt — Bot Uptime & Health Check`
  ].join("\n");

  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `tools_${Date.now()}.png`);
  try {
    const card = await renderQuoteBoardCard({
      title: "MAMUN_BOT TOOLS",
      subtitle: "Al Mamun khan (@hunterking42)",
      text: `Prefix: ${prefix} · Use ${prefix}help for all commands`,
      theme: "slate",
      uid: event.senderID
    });
    fs.writeFileSync(outPath, card);
    return api.sendMessage(
      { body, attachment: fs.createReadStream(outPath) },
      event.threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      event.messageID
    );
  } catch {
    return api.sendMessage(body, event.threadID, event.messageID);
  }
};
