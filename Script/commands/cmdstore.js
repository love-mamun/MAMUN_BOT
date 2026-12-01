const axios = require("axios");
const availableCmdsUrl = "https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/availableCmds.json";
const cmdUrlsJson = "https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/cmdUrls.json";
const ITEMS_PER_PAGE = 10;

module.exports.config = {
  name: "cmdstore",
  aliases: ["cs", "cmds"],
  credits: "Al Mamun khan",
  hasPermssion: 0,
  version: "7.0.0",
  usePrefix: true,
  prefix: true,
  description: "Commands Store by Al Mamun khan (@hunterking42)",
  countDown: 3,
  commandCategory: "store",
  category: "store",
  usages: "[command name | single character | page number]"
};

module.exports.run = async function ({ api, event, args }) {
  const query = args.join(" ").trim().toLowerCase();
  try {
    const response = await axios.get(availableCmdsUrl, { timeout: 8000 });
    const cmds = Array.isArray(response.data?.cmdName) ? response.data.cmdName : [];
    if (!cmds.length) {
      return api.sendMessage("❌ Command store list is currently empty.", event.threadID, event.messageID);
    }

    let finalArray = cmds;
    let page = 1;

    if (query) {
      if (!Number.isNaN(Number(query))) {
        page = parseInt(query, 10);
      } else if (query.length === 1) {
        finalArray = cmds.filter((cmd) => String(cmd.cmd || "").toLowerCase().startsWith(query));
        if (!finalArray.length) {
          return api.sendMessage(`❌ No commands found starting with "${query}".`, event.threadID, event.messageID);
        }
      } else {
        finalArray = cmds.filter((cmd) => String(cmd.cmd || "").toLowerCase().includes(query));
        if (!finalArray.length) {
          return api.sendMessage(`❌ Command "${query}" not found.`, event.threadID, event.messageID);
        }
      }
    }

    const totalPages = Math.max(1, Math.ceil(finalArray.length / ITEMS_PER_PAGE));
    if (page < 1 || page > totalPages) {
      return api.sendMessage(`❌ Invalid page number (1 - ${totalPages}).`, event.threadID, event.messageID);
    }

    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const cmdsToShow = finalArray.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    let msg = `╭───✦ Cmd Store ✦───╮\n│ Page ${page} / ${totalPages}\n│ Total: ${finalArray.length} commands\n`;
    cmdsToShow.forEach((cmd, index) => {
      msg += `│ ${startIndex + index + 1}. ${cmd.cmd} (Author: ${cmd.author || "N/A"})\n`;
    });
    msg += `╰─────────────⧕`;
    if (page < totalPages) {
      msg += `\nType "${this.config.name} ${page + 1}" for more, or reply with a number.`;
    }

    return api.sendMessage(
      msg,
      event.threadID,
      (error, info) => {
        if (!error && info) {
          global.client.handleReply.push({
            name: this.config.name,
            type: "reply",
            messageID: info.messageID,
            author: event.senderID,
            cmdName: finalArray,
            page
          });
        }
      },
      event.messageID
    );
  } catch {
    return api.sendMessage("❌ Failed to retrieve commands.", event.threadID, event.messageID);
  }
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  if (handleReply.author != event.senderID) {
    return api.sendMessage("Only the requester can select from this menu.", event.threadID, event.messageID);
  }
  const reply = parseInt(event.body, 10);
  const startIndex = (handleReply.page - 1) * ITEMS_PER_PAGE;
  const maxIndex = Math.min(startIndex + ITEMS_PER_PAGE, handleReply.cmdName.length);

  if (Number.isNaN(reply) || reply < startIndex + 1 || reply > maxIndex) {
    return api.sendMessage(`❌ Reply with a number between ${startIndex + 1} and ${maxIndex}.`, event.threadID, event.messageID);
  }

  try {
    const item = handleReply.cmdName[reply - 1];
    const response = await axios.get(cmdUrlsJson, { timeout: 8000 });
    const selectedCmdUrl = response.data?.[item.cmd];
    if (!selectedCmdUrl) {
      return api.sendMessage("❌ Command URL not found.", event.threadID, event.messageID);
    }
    try { api.unsendMessage(handleReply.messageID); } catch {}
    return api.sendMessage(
      `╭───────⭓\n│ STATUS: ${item.status || "N/A"}\n│ Command URL: ${selectedCmdUrl}\n╰─────────────⭓`,
      event.threadID,
      event.messageID
    );
  } catch {
    return api.sendMessage("❌ Failed to retrieve the command URL.", event.threadID, event.messageID);
  }
};