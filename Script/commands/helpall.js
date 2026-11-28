const fs = require("fs-extra");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "helpall",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Show full command list by category or page",
  commandCategory: "system",
  usages: "[Name module | all | page]",
  cooldowns: 5
};

module.exports.run = function ({ api, event, args }) {
  const { commands } = global.client;
  const { threadID, messageID } = event;
  const threadSetting = global.data.threadData.get(parseInt(threadID)) || {};
  const prefix = Object.prototype.hasOwnProperty.call(threadSetting, "PREFIX")
    ? threadSetting.PREFIX
    : global.config.PREFIX || "/";
  const banner = getBrandBannerPath();
  const makeMsg = (body) =>
    banner && fs.existsSync(banner)
      ? { body, attachment: fs.createReadStream(banner) }
      : body;

  const query = (args[0] || "").toLowerCase();
  if (query && query !== "all" && isNaN(parseInt(query, 10))) {
    const cmd = commands.get(query);
    if (cmd) {
      const c = cmd.config;
      const body = `╭──────•◈•──────╮
 | Al Mamun khan Bot (@hunterking42)
 |● Name: ${c.name}
 |● Usage: ${prefix}${c.name} ${c.usages || ""}
 |● Description: ${c.description || "-"}
 |● Category: ${c.commandCategory || "system"}
 |● Cooldown: ${c.cooldowns || 5}s
 |● Credits: ${c.credits || "Al Mamun khan"}
╰──────•◈•──────╯`;
      return api.sendMessage(makeMsg(body), threadID, messageID);
    }
  }

  const groups = new Map();
  for (const cmd of commands.values()) {
    const cat = String(cmd.config.commandCategory || "other").toLowerCase();
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(cmd.config.name);
  }

  let body = "✿ 𝗖𝗢𝗠𝗠𝗔𝗡𝗗 𝗟𝗜𝗦𝗧 ✿\n\n";
  for (const [cat, list] of groups.entries()) {
    body += `❄️ ${cat.charAt(0).toUpperCase() + cat.slice(1)}\n${list.sort().join(" • ")}\n\n`;
  }
  body += `✿══════════════✿\n│ Use ${prefix}help [Command Name]\n│ Owner: Al Mamun khan (@hunterking42)\n│ Total Commands: ${commands.size}\n————————————`;

  return api.sendMessage(makeMsg(body), threadID, messageID);
};
