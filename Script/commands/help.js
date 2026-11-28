const fs = require("fs-extra");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "help",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Command reference & usage guide",
  commandCategory: "system",
  usages: "[Name module | all | page]",
  cooldowns: 5,
  envConfig: {
    autoUnsend: true,
    delayUnsend: 20
  }
};

module.exports.languages = {
  en: {
    moduleInfo:
      "╭──────•◈•──────╮\n | Al Mamun khan Bot (@hunterking42)\n |●𝗡𝗮𝗺𝗲: •—» %1 «—•\n |●𝗨𝘀𝗮𝗴𝗲: %3\n |●𝗗𝗲𝘀𝗰𝗿𝗶𝗽𝘁𝗶𝗼𝗻: %2\n |●𝗖𝗮𝘁𝗲𝗴𝗼𝗿𝘆: %4\n |●𝗪𝗮𝗶𝘁𝗶𝗻𝗴 𝘁𝗶𝗺𝗲: %5 second(s)\n |●𝗣𝗲𝗿𝗺𝗶𝘀𝘀𝗶𝗼𝗻: %6\n |𝗠𝗼𝗱𝘂𝗹𝗲 𝗰𝗼𝗱𝗲 𝗯𝘆\n |•—» %7 «—•\n╰──────•◈•──────╯",
    helpList: '[ There are %1 commands on this bot, Use: "%2help nameCommand" to know how to use! ]',
    user: "User",
    adminGroup: "Admin group",
    adminBot: "Admin bot"
  }
};

module.exports.handleEvent = function ({ api, event, getText }) {
  const { commands } = global.client;
  const { threadID, messageID, body } = event;
  if (!body || typeof body !== "string" || body.indexOf("help") !== 0) return;
  const splitBody = body.slice(body.indexOf("help")).trim().split(/\s+/);
  if (splitBody.length === 1 || !commands.has(splitBody[1].toLowerCase())) return;
  const threadSetting = global.data.threadData.get(parseInt(threadID)) || {};
  const command = commands.get(splitBody[1].toLowerCase());
  const prefix = Object.prototype.hasOwnProperty.call(threadSetting, "PREFIX")
    ? threadSetting.PREFIX
    : global.config.PREFIX;
  return api.sendMessage(
    getText(
      "moduleInfo",
      command.config.name,
      command.config.description,
      `${prefix}${command.config.name} ${command.config.usages || ""}`,
      command.config.commandCategory,
      command.config.cooldowns,
      command.config.hasPermssion == 0
        ? getText("user")
        : command.config.hasPermssion == 1
        ? getText("adminGroup")
        : getText("adminBot"),
      command.config.credits || "Al Mamun khan"
    ),
    threadID,
    messageID
  );
};

module.exports.run = function ({ api, event, args, getText }) {
  const { commands } = global.client;
  const { threadID, messageID } = event;
  const command = commands.get((args[0] || "").toLowerCase());
  const threadSetting = global.data.threadData.get(parseInt(threadID)) || {};
  const prefix = Object.prototype.hasOwnProperty.call(threadSetting, "PREFIX")
    ? threadSetting.PREFIX
    : global.config.PREFIX;
  const bannerPath = getBrandBannerPath();
  const makeAttachment = () => (bannerPath && fs.existsSync(bannerPath) ? fs.createReadStream(bannerPath) : undefined);

  if (args[0] === "all") {
    const group = [];
    for (const commandConfig of commands.values()) {
      const cat = String(commandConfig.config.commandCategory || "other").toLowerCase();
      const existing = group.find((item) => item.group === cat);
      if (!existing) group.push({ group: cat, cmds: [commandConfig.config.name] });
      else existing.cmds.push(commandConfig.config.name);
    }
    let msg = "";
    group.forEach((commandGroup) => {
      msg += `❄️ ${commandGroup.group.charAt(0).toUpperCase() + commandGroup.group.slice(1)}\n${commandGroup.cmds.join(" • ")}\n\n`;
    });

    const fullBody = `✿🄲🄾🄼🄼🄰🄽🄳 🄻🄸🅂🅃✿\n\n${msg}✿══════════════✿\n│𝗨𝘀𝗲 ${prefix}help [Name?]\n│𝗨𝘀𝗲 ${prefix}help [Page?]\n│𝗢𝗪𝗡𝗘𝗥 : Al Mamun khan (@hunterking42)\n│𝗧𝗢𝗧𝗔𝗟 : ${commands.size}\n————————————`;
    return api.sendMessage(
      bannerPath ? { body: fullBody, attachment: makeAttachment() } : fullBody,
      threadID,
      messageID
    );
  }

  if (!command) {
    const arrayInfo = Array.from(commands.keys()).sort((a, b) => a.localeCompare(b));
    const numberOfOnePage = 15;
    const totalPages = Math.max(1, Math.ceil(arrayInfo.length / numberOfOnePage));
    const page = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), totalPages);
    const first = numberOfOnePage * (page - 1);
    const helpView = arrayInfo.slice(first, first + numberOfOnePage);

    let msg = "";
    for (const cmds of helpView) msg += `•—»[ ${cmds} ]«—•\n`;
    const siu = "╭──────•◈•──────╮\n | Al Mamun khan Bot \n | 🄲🄾🄼🄼🄰🄽🄳 🄻🄸🅂🅃 \n╰──────•◈•──────╯";
    const text = `╭──────•◈•──────╮\n│𝗨𝘀𝗲 ${prefix}help [Name?]\n│𝗨𝘀𝗲 ${prefix}help [Page?]\n│𝗢𝗪𝗡𝗘𝗥 : Al Mamun khan (@hunterking42)\n│𝗧𝗢𝗧𝗔𝗟 : [${arrayInfo.length}]\n│📛🄿🄰🄶🄴📛 : [${page}/${totalPages}]\n╰──────•◈•──────╯`;
    const body = `${siu}\n\n${msg}${text}`;
    return api.sendMessage(
      bannerPath ? { body, attachment: makeAttachment() } : body,
      threadID,
      messageID
    );
  }

  const leiamname = getText(
    "moduleInfo",
    command.config.name,
    command.config.description,
    command.config.usages || "",
    command.config.commandCategory,
    command.config.cooldowns,
    command.config.hasPermssion == 0
      ? getText("user")
      : command.config.hasPermssion == 1
      ? getText("adminGroup")
      : getText("adminBot"),
    command.config.credits || "Al Mamun khan"
  );

  return api.sendMessage(
    bannerPath ? { body: leiamname, attachment: makeAttachment() } : leiamname,
    threadID,
    messageID
  );
};