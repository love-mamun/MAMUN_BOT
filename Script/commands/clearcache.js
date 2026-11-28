const fs = require("fs-extra");
const path = require("path");

module.exports.config = {
  name: "clearcache",
  version: "1.1.0",
  hasPermssion: 2,
  credits: "Al Mamun khan",
  description: "Delete cached temporary files by extension",
  commandCategory: "system",
  usages: "[extension, e.g. mp3 | png | mp4]",
  cooldowns: 2
};

module.exports.run = async function ({ event, api, args }) {
  const permission = global.config.ADMINBOT || [];
  if (!permission.includes(String(event.senderID))) {
    return api.sendMessage("Al Mamun khan (@hunterking42) only.", event.threadID, event.messageID);
  }
  const ext = String(args[0] || "").replace(/^\./, "").trim();
  if (!ext) {
    return api.sendMessage("Please enter a file extension to delete (e.g. png, mp3, mp4).", event.threadID, event.messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const listFile = fs.readdirSync(cacheDir).filter((item) => item.endsWith("." + ext));
  if (!listFile.length) {
    return api.sendMessage(`No *.${ext} files found in cache.`, event.threadID, event.messageID);
  }

  const msg = listFile.slice(0, 40).join("\n");
  return api.sendMessage(
    `${msg}\n\nFound ${listFile.length} file(s). Reply Y to delete them or N to cancel.`,
    event.threadID,
    (error, info) => {
      if (error || !info) return;
      global.client.handleReply.push({
        step: 0,
        name: this.config.name,
        file_en: ext,
        messageID: info.messageID,
        author: event.senderID
      });
    },
    event.messageID
  );
};

module.exports.handleReply = async function ({ event, api, handleReply }) {
  if (handleReply.author !== event.senderID) return;
  if (String(event.body || "").trim().toUpperCase() === "Y") {
    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });
    const listFile = fs.readdirSync(cacheDir).filter((item) => item.endsWith("." + handleReply.file_en));
    for (const file of listFile) {
      try { fs.unlinkSync(path.join(cacheDir, file)); } catch {}
    }
    return api.sendMessage(
      `Deleted ${listFile.length} file(s) with extension .${handleReply.file_en}.`,
      event.threadID,
      event.messageID
    );
  }
  return api.sendMessage("Cancelled cache cleanup.", event.threadID, event.messageID);
};