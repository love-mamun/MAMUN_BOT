const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { fetchImageBuffer, fetchAvatarSafe } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "avt",
  version: "1.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Get Facebook avatar by user, mention, ID, link, or group box",
  commandCategory: "Công cụ",
  cooldowns: 0
};

async function findFbUidFromLink(link) {
  const clean = String(link || "").trim();
  const idMatch = clean.match(/(?:profile\.php\?id=|\/)(\d{8,20})(?:[/?&]|$)/);
  if (idMatch) return idMatch[1];
  try {
    const res = await axios.get(clean, {
      timeout: 10000,
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
    });
    const html = String(res.data || "");
    const m =
      html.match(/"userID":"(\d+)"/) ||
      html.match(/"entity_id":"(\d+)"/) ||
      html.match(/fb:\/\/profile\/(\d+)/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

async function sendUidAvatar(api, threadID, messageID, uid, label = "FB", caption = "") {
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `avt_${uid || "u"}_${Date.now()}.png`);
  try {
    const buf = await fetchAvatarSafe(uid, label, 720);
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      caption
        ? { body: caption, attachment: fs.createReadStream(outPath) }
        : { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch {
    return api.sendMessage("[☢️]→ Can't fetch avatar for this user.", threadID, messageID);
  }
}

module.exports.run = async function ({ api, event, args, Threads }) {
  const { threadID, messageID, senderID } = event;
  const threadDataObj = (await Threads.getData(String(threadID)).catch(() => null)) || {};
  const threadSetting = threadDataObj.data || {};
  const prefix = Object.prototype.hasOwnProperty.call(threadSetting, "PREFIX")
    ? threadSetting.PREFIX
    : global.config.PREFIX || "/";
  const mn = this.config.name;

  if (!args[0]) {
    return api.sendMessage(
      `[☢️]=== 𝗙𝗔𝗖𝗘𝗕𝗢𝗢𝗞 𝗔𝗩𝗧 ===[☢️]
• ${prefix}${mn} box [threadID optional]
• ${prefix}${mn} id [uid]
• ${prefix}${mn} link [facebook profile url]
• ${prefix}${mn} user [@mention optional]`,
      threadID,
      messageID
    );
  }

  const sub = args[0].toLowerCase();
  if (sub === "box") {
    try {
      const targetThread = args[1] || threadID;
      const threadInfo = await api.getThreadInfo(targetThread);
      if (!threadInfo || !threadInfo.imageSrc) {
        return api.sendMessage(`[☢️]→ No group picture set for ${threadInfo ? threadInfo.threadName : targetThread}.`, threadID, messageID);
      }
      const cacheDir = path.join(__dirname, "cache");
      fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `avt_box_${Date.now()}.png`);
      const buf = await fetchImageBuffer(threadInfo.imageSrc);
      fs.writeFileSync(outPath, buf);
      return api.sendMessage(
        { body: `[☢️]→ Avatar of box ${threadInfo.threadName}`, attachment: fs.createReadStream(outPath) },
        threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} },
        messageID
      );
    } catch {
      return api.sendMessage("[☢️]→ Failed to fetch group avatar.", threadID, messageID);
    }
  }

  if (sub === "id") {
    const id = args[1];
    if (!id) return api.sendMessage("[☢️]→ Please enter UID to get avatar.", threadID, messageID);
    return sendUidAvatar(api, threadID, messageID, id, id);
  }

  if (sub === "link") {
    const link = args[1] || (event.messageReply && event.messageReply.body);
    if (!link) return api.sendMessage("[☢️]→ Please enter a Facebook profile link.", threadID, messageID);
    const id = await findFbUidFromLink(link);
    if (!id) return api.sendMessage("[☢️]→ Could not extract UID from that profile link.", threadID, messageID);
    return sendUidAvatar(api, threadID, messageID, id, id);
  }

  if (sub === "user") {
    const mentionIds = event.mentions ? Object.keys(event.mentions) : [];
    const targetId = mentionIds.length > 0 ? mentionIds[0] : senderID;
    return sendUidAvatar(api, threadID, messageID, targetId, targetId);
  }

  return api.sendMessage(`[☢️]→ Enter ${prefix}${mn} to see usage.`, threadID, messageID);
};
