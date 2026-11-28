const fs = require("fs-extra");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "menu",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Command category explorer",
  usages: "[all/-a] [page]",
  commandCategory: "For users",
  cooldowns: 5
};

function makeBannerPayload(body) {
  const banner = getBrandBannerPath();
  if (banner && fs.existsSync(banner)) {
    return { body, attachment: [fs.createReadStream(banner)] };
  }
  return { body };
}

module.exports.handleReply = async function ({ api, event, handleReply }) {
  let num = parseInt(String(event.body || "").split(" ")[0].trim(), 10);
  if (handleReply.bonus) num -= handleReply.bonus;
  let msg = "";
  const data = handleReply.content || [];
  let check = false;

  if (isNaN(num)) msg = "𝗣𝗹𝗲𝗮𝘀𝗲 𝘀𝗲𝗹𝗲𝗰𝘁 𝗮 𝗻𝘂𝗺𝗯𝗲𝗿";
  else if (num > data.length || num <= 0) msg = "𝗧𝗵𝗲 𝗻𝘂𝗺𝗯𝗲𝗿 𝘆𝗼𝘂 𝘀𝗲𝗹𝗲𝗰𝘁𝗲𝗱 𝗶𝘀 𝗻𝗼𝘁 𝗶𝗻 𝘁𝗵𝗲 𝗹𝗶𝘀𝘁, 𝗽𝗹𝗲𝗮𝘀𝗲 𝘁𝗿𝘆 𝗮𝗴𝗮𝗶𝗻";
  else {
    const { commands } = global.client;
    const dataAfter = data[num - 1];
    if (handleReply.type === "cmd_info") {
      const cmdObj = commands.get(dataAfter);
      const command_config = cmdObj ? cmdObj.config : {};
      msg += ` ｢ ${String(command_config.commandCategory || "system").toUpperCase()} ｣ \n`;
      msg += `\nᴄᴏᴍᴍᴀɴᴅ ɴᴀᴍᴇ: ${dataAfter}`;
      msg += `\nᴅᴇsᴄʀɪʙᴇ: ${command_config.description || "-"}`;
      msg += `\nᴜsɪɴɢ: ${command_config.usages || ""}`;
      msg += `\nᴡᴀɪᴛɪɴɢ ᴛɪᴍᴇ: ${command_config.cooldowns || 5}s`;
      msg += `\nᴘᴏᴡᴇʀ: ${command_config.hasPermssion == 0 ? "User" : command_config.hasPermssion == 1 ? "Group administrator" : "Bot admin"}`;
      msg += `\n⋆✦⋆⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⋆✦⋆`;
      msg += `\n\nModule code by ${command_config.credits || "Al Mamun khan"}`;
    } else {
      check = true;
      let count = 0;
      msg += ` ${String(dataAfter.group || "").toUpperCase()} \n`;
      (dataAfter.cmds || []).forEach((item) => {
        const cmdObj = commands.get(item);
        msg += `\n ｢${(count += 1)}.｣ ${item}: ${cmdObj ? cmdObj.config.description : ""}`;
      });
      msg += "\n\n𝗺𝗲𝘀𝘀𝗮𝗴𝗲 𝗯𝘆 𝗻𝘂𝗺𝗯𝗲𝗿 𝘁𝗼 𝘃𝗶𝗲𝘄 𝗰𝗼𝗺𝗺𝗮𝗻𝗱 𝗱𝗲𝘁𝗮𝗶𝗹𝘀";
    }
  }

  try { api.unsendMessage(handleReply.messageID); } catch {}
  return api.sendMessage(
    makeBannerPayload(msg),
    event.threadID,
    (error, info) => {
      if (error || !info) return;
      if (check && data[num - 1]) {
        global.client.handleReply.push({
          type: "cmd_info",
          name: this.config.name,
          messageID: info.messageID,
          content: data[num - 1].cmds
        });
      }
    },
    event.messageID
  );
};

module.exports.run = async function ({ api, event, args }) {
  const { commands } = global.client;
  const { threadID, messageID } = event;
  const threadSetting = global.data.threadData.get(parseInt(threadID)) || {};
  const prefix = Object.prototype.hasOwnProperty.call(threadSetting, "PREFIX")
    ? threadSetting.PREFIX
    : global.config.PREFIX;

  const group = [];
  let msg = "╭•┄┅════❁🌺❁════┅┄•╮\n আসসালামু আলাইকুম-!!🖤💫\n╰•┄┅════❁🌺❁════┅┄•╯\n\n𝐀𝐋 𝐌𝐀𝐌𝐔𝐍 𝐊𝐇𝐀𝐍 𝐁𝐎𝐓 𝐌𝐄𝐍𝐔\n⋆✦⋆⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⋆✦⋆\n";
  let check = true;

  for (const commandConfig of commands.values()) {
    const cat = String(commandConfig.config.commandCategory || "other").toLowerCase();
    const existing = group.find((item) => item.group === cat);
    if (!existing) group.push({ group: cat, cmds: [commandConfig.config.name] });
    else existing.cmds.push(commandConfig.config.name);
  }

  if (args[0] && ["all", "-a"].includes(args[0].trim())) {
    const all_commands = [];
    group.forEach((commandGroup) => {
      commandGroup.cmds.forEach((item) => all_commands.push(item));
    });
    const perPage = 30;
    const page_num_total = Math.max(1, Math.ceil(all_commands.length / perPage));
    let page_num_input = 1;
    if (args[1]) {
      page_num_input = parseInt(args[1], 10);
      if (isNaN(page_num_input) || page_num_input > page_num_total || page_num_input <= 0) {
        check = false;
        msg = "𝗧𝗵𝗲 𝗽𝗮𝗴𝗲 𝗻𝘂𝗺𝗯𝗲𝗿 𝘆𝗼𝘂 𝘀𝗲𝗹𝗲𝗰𝘁𝗲𝗱 𝗶𝘀 𝗻𝗼𝘁 𝘃𝗮𝗹𝗶𝗱.";
      }
    }
    const index_start = (page_num_input - 1) * perPage;
    const sliced = all_commands.slice(index_start, index_start + perPage);
    if (check) {
      let idx = index_start;
      sliced.forEach((e) => {
        const cmdObj = commands.get(e);
        msg += `\n${(idx += 1)}. ${e}: ${cmdObj ? cmdObj.config.description : ""}`;
      });
      msg += `\n\nPage ${page_num_input}/${page_num_total}`;
      msg += `\nUse: ${prefix}menu all [page] | ${prefix}help all`;
    }
    return api.sendMessage(
      makeBannerPayload(msg),
      threadID,
      (error, info) => {
        if (!error && info && check) {
          global.client.handleReply.push({
            type: "cmd_info",
            bonus: index_start,
            name: this.config.name,
            messageID: info.messageID,
            content: sliced
          });
        }
      },
      messageID
    );
  }

  group.forEach((commandGroup, idx) => {
    msg += `\n${idx + 1}. ${commandGroup.group.toUpperCase()} (${commandGroup.cmds.length})`;
  });
  msg += `\n\nReply with a number to view commands in that category, or use ${prefix}menu all`;

  return api.sendMessage(
    makeBannerPayload(msg),
    threadID,
    (error, info) => {
      if (!error && info) {
        global.client.handleReply.push({
          name: this.config.name,
          bonus: 0,
          messageID: info.messageID,
          content: group
        });
      }
    },
    messageID
  );
};