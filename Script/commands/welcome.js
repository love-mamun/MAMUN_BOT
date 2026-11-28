const { getStore } = require("../../utils/store");

const floodBuckets = new Map();

module.exports.config = {
  name: "welcome",
  version: "1.0.0",
  hasPermssion: 1,
  credits: "Al Mamun khan",
  description: "Bilingual group welcome rules & adaptive anti-spam flood gate",
  commandCategory: "Moderation",
  usages: "[status | on/off | setbn <msg> | seten <msg> | flood <max>/<sec> | flood on/off]",
  cooldowns: 3
};

module.exports.handleEvent = async function ({ api, event, Users }) {
  const { threadID, senderID, messageID, isGroup, body } = event;
  if (!isGroup || !threadID || !senderID || !body) return;
  if (api && typeof api.getCurrentUserID === "function" && String(senderID) === String(api.getCurrentUserID())) return;

  const adminList = (global.config?.ADMINBOT || []).map(String);
  if (adminList.includes(String(senderID))) return;

  const store = getStore();
  const cfg = store.getThreadConfig(threadID);
  const flood = cfg.flood || {};
  if (!flood.enabled) return;

  const maxMessages = Math.max(4, Number(flood.maxMessages || 8));
  const windowMs = Math.max(5, Number(flood.windowSec || 15)) * 1000;
  const key = `${threadID}:${senderID}`;
  const now = Date.now();
  const list = (floodBuckets.get(key) || []).filter((ts) => now - ts <= windowMs);
  list.push(now);
  floodBuckets.set(key, list);

  if (list.length === maxMessages) {
    let userName = String(senderID);
    try {
      if (Users && typeof Users.getNameUser === "function") {
        userName = await Users.getNameUser(senderID);
      }
    } catch {
      // ignore
    }
    const warn = store.addWarning(threadID, senderID, "Spam flood burst");
    api.sendMessage(
      `🚦 ফ্লাড সতর্কতা (${warn.count}/${cfg.shield?.maxWarnings || 3}): ${userName}, দয়া করে একসাথে এত দ্রুত মেসেজ পাঠাবেন না।\n(Flood limit: please slow down.)`,
      threadID,
      messageID
    );
  }
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const store = getStore();
  const cfg = store.getThreadConfig(threadID);
  const sub = (args[0] || "status").toLowerCase();

  if (sub === "on" || sub === "off") {
    store.updateThreadConfig(threadID, { welcome: { enabled: sub === "on" } });
    return api.sendMessage(
      `👋 কাস্টম ওয়েলকাম মেসেজ ${sub === "on" ? "চালু" : "বন্ধ"} করা হয়েছে।\n(Custom bilingual welcome is now ${sub.toUpperCase()}.)`,
      threadID,
      messageID
    );
  }

  if (sub === "setbn" && args.length > 1) {
    const text = args.slice(1).join(" ");
    store.updateThreadConfig(threadID, { welcome: { enabled: true, messageBn: text } });
    return api.sendMessage(`✅ বাংলা ওয়েলকাম মেসেজ সেভ হয়েছে:\n${text}`, threadID, messageID);
  }

  if (sub === "seten" && args.length > 1) {
    const text = args.slice(1).join(" ");
    store.updateThreadConfig(threadID, { welcome: { enabled: true, messageEn: text } });
    return api.sendMessage(`✅ English welcome message saved:\n${text}`, threadID, messageID);
  }

  if (sub === "flood") {
    const val = (args[1] || "").toLowerCase();
    if (val === "on" || val === "off") {
      store.updateThreadConfig(threadID, { flood: { enabled: val === "on" } });
      return api.sendMessage(
        `🚦 অ্যান্টি-ফ্লাড গেট ${val === "on" ? "চালু" : "বন্ধ"} করা হয়েছে।\n(Flood gate is now ${val.toUpperCase()}.)`,
        threadID,
        messageID
      );
    }
    const parts = val.split("/");
    const maxMessages = Number(parts[0]);
    const windowSec = Number(parts[1] || 15);
    if (Number.isFinite(maxMessages) && maxMessages >= 4) {
      store.updateThreadConfig(threadID, {
        flood: { enabled: true, maxMessages, windowSec: Math.max(5, windowSec || 15) }
      });
      return api.sendMessage(
        `🚦 ফ্লাড সীমা সেট হয়েছে: ${maxMessages} মেসেজ / ${Math.max(5, windowSec || 15)} সেকেন্ড।\n(Flood gate set to ${maxMessages} msgs / ${Math.max(5, windowSec || 15)}s.)`,
        threadID,
        messageID
      );
    }
  }

  const w = cfg.welcome;
  const f = cfg.flood;
  return api.sendMessage(
    `👋 ওয়েলকাম ও ফ্লাড গেট (Welcome & Flood Status)\n• Custom Welcome: ${w.enabled ? "ON" : "OFF"}\n• বাংলা: ${w.messageBn}\n• English: ${w.messageEn}\n• Flood Gate: ${f.enabled ? "ON" : "OFF"} (${f.maxMessages} msgs / ${f.windowSec}s)\n\nUsage: /welcome on|off | setbn <msg> | seten <msg> | flood on|off | flood 8/15`,
    threadID,
    messageID
  );
};
