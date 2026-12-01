const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { fetchAvatarSafe } = require("../../utils/canvasTemplates");

async function getBabyTeachCount(uid) {
  try {
    const base = await axios.get("https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json", { timeout: 5000 });
    const apiBase = base.data && base.data.api;
    if (!apiBase) return 0;
    const response = await axios.get(`${apiBase}/baby?list=all`, { timeout: 5000 });
    const list = response.data?.teacher?.teacherList;
    if (!Array.isArray(list)) return 0;
    return list.find((t) => t[uid])?.[uid] || 0;
  } catch {
    return 0;
  }
}

function formatMoney(num) {
  const n = Number(num) || 0;
  const units = ["", "K", "M", "B", "T", "Q"];
  let unit = 0;
  let val = n;
  while (val >= 1000 && ++unit < units.length) val /= 1000;
  return val.toFixed(1).replace(/\.0$/, "") + units[unit];
}

module.exports = {
  config: {
    name: "spy",
    version: "1.1.0",
    hasPermssion: 0,
    usePrefix: true,
    credits: "Al Mamun khan",
    description: "Get user information and profile photo",
    commandCategory: "information",
    cooldowns: 10
  },

  run: async function ({ event, Users, api, args }) {
    const { threadID, messageID, senderID } = event;
    const mentioned = Object.keys(event.mentions || {})[0];
    let uid;

    if (args[0]) {
      if (/^\d+$/.test(args[0])) uid = args[0];
      else {
        const match = args[0].match(/profile\.php\?id=(\d+)/);
        if (match) uid = match[1];
      }
    }
    if (!uid) {
      uid = event.type === "message_reply" && event.messageReply ? event.messageReply.senderID : mentioned || senderID;
    }

    try {
      const [userInfo, babyTeach, userData, allUser] = await Promise.all([
        api.getUserInfo(uid).catch(() => ({})),
        getBabyTeachCount(uid),
        Users.get(uid).catch(() => ({ money: 0 })),
        Users.getAll().catch(() => [])
      ]);

      const info = userInfo[uid] || {};
      const name = info.name || (await Users.getNameUser(uid).catch(() => `User ${uid}`)) || `User ${uid}`;
      const genderText = info.gender === 1 ? "Female" : info.gender === 2 ? "Male" : "Not specified";

      const rank = allUser.slice().sort((a, b) => (b.exp || 0) - (a.exp || 0)).findIndex((u) => u.userID === uid) + 1;
      const moneyRank = allUser.slice().sort((a, b) => (b.money || 0) - (a.money || 0)).findIndex((u) => u.userID === uid) + 1;

      const userInformation = [
        "╭─[ 𝐔𝐒𝐄𝐑 𝐈𝐍𝐅𝐎 ]",
        `├‣ Name: ${name}`,
        `├‣ Nickname: ${info.alternateName || "None"}`,
        `├‣ UID: ${uid}`,
        `├‣ Class: ${info.type ? String(info.type).toUpperCase() : "Member"}`,
        `├‣ Username: ${info.vanity || "None"}`,
        `├‣ Gender: ${genderText}`,
        `├‣ Birthday: ${info.isBirthday && info.isBirthday !== false ? info.isBirthday : "Private"}`,
        `├‣ Friend with bot: ${info.isFriend ? "Yes ✅" : "No ❎"}`,
        `╰‣ Profile URL: ${info.profileUrl || `https://facebook.com/${uid}`}`,
        "",
        "╭─[ 𝐔𝐒𝐄𝐑 𝐒𝐓𝐀𝐓𝐒 ]",
        `├‣ Money: $${formatMoney(userData?.money || 0)}`,
        `├‣ Rank: ${rank > 0 ? `#${rank}/${allUser.length}` : "N/A"}`,
        `├‣ Money Rank: ${moneyRank > 0 ? `#${moneyRank}/${allUser.length}` : "N/A"}`,
        `╰‣ Baby Teach: ${babyTeach}`
      ].join("\n");

      const cacheDir = path.join(__dirname, "cache");
      fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `spy_${uid}_${Date.now()}.png`);
      const avBuf = await fetchAvatarSafe(uid, name, 512);
      fs.writeFileSync(outPath, avBuf);

      return api.sendMessage(
        { body: userInformation, attachment: fs.createReadStream(outPath) },
        threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} },
        messageID
      );
    } catch (err) {
      return api.sendMessage(`Could not load user profile: ${err.message}`, threadID, messageID);
    }
  }
};
