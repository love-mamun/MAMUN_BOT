const fs = require("fs");
const path = require("path");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "approve",
  version: "1.1.0",
  hasPermssion: 2,
  credits: "Al Mamun khan",
  description: "Approve or manage threads allowed to use the bot",
  commandCategory: "Admin",
  usages: "[list | pending | del | help | threadID]",
  cooldowns: 5
};

const dataPath = path.join(__dirname, "cache", "approvedThreads.json");
const dataPending = path.join(__dirname, "cache", "pendingdThreads.json");

function ensureStoreFiles() {
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, JSON.stringify([], null, 2));
  if (!fs.existsSync(dataPending)) fs.writeFileSync(dataPending, JSON.stringify([], null, 2));
}

function readJsonList(filePath) {
  ensureStoreFiles();
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

module.exports.onLoad = () => {
  ensureStoreFiles();
};

module.exports.handleReply = async function ({ event, api, handleReply, args }) {
  if (handleReply.author !== event.senderID) return;
  const { body, threadID, messageID } = event;
  const approved = readJsonList(dataPath);
  const pending = readJsonList(dataPending);
  const targetId = args && args[0] ? String(args[0]) : String(threadID);

  if (handleReply.type === "pending" && String(body || "").trim().toUpperCase() === "A") {
    if (!approved.includes(targetId)) approved.push(targetId);
    fs.writeFileSync(dataPath, JSON.stringify(approved, null, 2));
    const idx = pending.indexOf(targetId);
    if (idx !== -1) pending.splice(idx, 1);
    fs.writeFileSync(dataPending, JSON.stringify(pending, null, 2));
    return api.sendMessage(`[ OK ] Approved thread ${targetId}.`, threadID, messageID);
  }
};

module.exports.run = async ({ event, api, args, Threads, Users }) => {
  const { threadID, messageID, senderID } = event;
  const approved = readJsonList(dataPath);
  const pending = readJsonList(dataPending);
  const sub = String(args[0] || "").toLowerCase();
  const reason = args.slice(2).join(" ");
  let targetId = args[0] ? String(args[0]) : String(threadID);

  if (sub === "list" || sub === "l") {
    let msg = `=====「 APPROVED THREADS (${approved.length}) 」=====\n`;
    let count = 0;
    for (const id of approved) {
      let name = id;
      try {
        const info = await api.getThreadInfo(id);
        name = (info && info.threadName) || (await Users.getNameUser(id)) || id;
      } catch {}
      msg += `\n${++count}. ${name}\nID: ${id}`;
    }
    return api.sendMessage(msg, threadID, (err, info) => {
      if (!err && info) {
        global.client.handleReply.push({
          name: this.config.name,
          messageID: info.messageID,
          author: senderID,
          type: "a"
        });
      }
    }, messageID);
  }

  if (sub === "pending" || sub === "p") {
    let msg = `=====「 PENDING THREADS (${pending.length}) 」=====\n`;
    let count = 0;
    for (const id of pending) {
      let name = id;
      try {
        const info = await api.getThreadInfo(id);
        name = (info && info.threadName) || (await Users.getNameUser(id)) || id;
      } catch {}
      msg += `\n${++count}. ${name}\nID: ${id}`;
    }
    return api.sendMessage(msg, threadID, (err, info) => {
      if (!err && info) {
        global.client.handleReply.push({
          name: this.config.name,
          messageID: info.messageID,
          author: senderID,
          type: "pending"
        });
      }
    }, messageID);
  }

  if (sub === "help" || sub === "h") {
    const tData = ((await Threads.getData(String(threadID)).catch(() => null)) || {}).data || {};
    const prefix = Object.prototype.hasOwnProperty.call(tData, "PREFIX")
      ? tData.PREFIX
      : global.config.PREFIX || "/";
    return api.sendMessage(
      `=====「 APPROVE HELP 」=====\n• ${prefix}approve list (l) => View approved boxes\n• ${prefix}approve pending (p) => View pending boxes\n• ${prefix}approve del (d) [ID] => Remove approved box\n• ${prefix}approve [ID] => Approve box`,
      threadID,
      messageID
    );
  }

  if (sub === "del" || sub === "d") {
    targetId = args[1] ? String(args[1]) : String(threadID);
    if (!approved.includes(targetId)) {
      return api.sendMessage("[ ERR ] Box is not in the approved list.", threadID, messageID);
    }
    approved.splice(approved.indexOf(targetId), 1);
    fs.writeFileSync(dataPath, JSON.stringify(approved, null, 2));
    api.sendMessage(
      `[ NOTICE ] Box ${targetId} has been removed from the approved list.${reason ? `\nReason: ${reason}` : ""}`,
      targetId
    );
    return api.sendMessage(`[ OK ] Removed ${targetId} from approved list.`, threadID, messageID);
  }

  if (isNaN(parseInt(targetId, 10))) {
    return api.sendMessage("[ ERR ] Please provide a valid numeric thread ID.", threadID, messageID);
  }
  if (approved.includes(targetId)) {
    return api.sendMessage(`[ - ] Thread ${targetId} is already approved.`, threadID, messageID);
  }

  approved.push(targetId);
  fs.writeFileSync(dataPath, JSON.stringify(approved, null, 2));
  const pendingIdx = pending.indexOf(targetId);
  if (pendingIdx !== -1) {
    pending.splice(pendingIdx, 1);
    fs.writeFileSync(dataPending, JSON.stringify(pending, null, 2));
  }

  const noticeBody = `✨ আপনার গ্রুপটি অনুমোদন করা হয়েছে 🙌
এই বটটি শুধু জ্ঞানমূলক ও বিনোদনমূলক কাজে ব্যবহারের জন্য তৈরি করা হয়েছে।
❌ কোনো ধরনের খারাপ ব্যবহার, গালাগালি বা অশ্লীলতা সম্পূর্ণ নিষিদ্ধ।

🤖 BOT: ${global.config.BOTNAME || "Al Mamun khan Bot"}
📌 Prefix: ${global.config.PREFIX || "/"}
👤 Admin: Al Mamun khan (@hunterking42)
🌐 Facebook: https://www.facebook.com/hunterking42`;

  const banner = getBrandBannerPath();
  api.sendMessage(
    banner && fs.existsSync(banner)
      ? { body: noticeBody, attachment: fs.createReadStream(banner) }
      : noticeBody,
    targetId
  );

  return api.sendMessage(`[ OK ] Successfully approved thread ${targetId}.`, threadID, messageID);
};
