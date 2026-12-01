const fs = require("fs-extra");
const path = require("path");
const { fetchAvatarSafe } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "stalk",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "View clean profile details of a Facebook user",
  commandCategory: "Information",
  usages: "[@mention | reply | uid]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Users, Currencies }) {
  const { threadID, messageID, senderID, mentions, messageReply } = event;
  let uid = senderID;
  if (args[0] && /^\d{5,}$/.test(args[0])) uid = args[0];
  else if (Object.keys(mentions || {}).length > 0) uid = Object.keys(mentions)[0];
  else if (messageReply?.senderID) uid = messageReply.senderID;

  try {
    const infoMap = await api.getUserInfo(uid).catch(() => ({}));
    const user = infoMap?.[uid] || {};
    const name = user.name || (await Users.getNameUser(uid)) || "Facebook User";
    const vanity = user.vanity ? `@${user.vanity}` : "N/A";
    const profileUrl = user.profileUrl || `https://www.facebook.com/${uid}`;
    const gender = user.gender === 2 ? "Male" : user.gender === 1 ? "Female" : "Not specified";
    const isFriend = user.isFriend ? "Yes" : "No";
    const cur = (await Currencies.getData(uid).catch(() => ({}))) || {};
    const money = Number(cur.money || 0);
    const exp = Number(cur.exp || 0);

    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `stalk_${uid}_${Date.now()}.png`);
    const avBuf = await fetchAvatarSafe(uid, name, 512);
    fs.writeFileSync(outPath, avBuf);

    const body = [
      `👤 𝗨𝗦𝗘𝗥 𝗜𝗡𝗙𝗢 — ${name}`,
      `• UID: ${uid}`,
      `• Username: ${vanity}`,
      `• Gender: ${gender}`,
      `• Bot Friend: ${isFriend}`,
      `• Wallet: $${money} | EXP: ${exp}`,
      `• Profile: ${profileUrl}`,
      "",
      "— Al Mamun khan (@hunterking42)"
    ].join("\n");

    return api.sendMessage(
      { body, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("❌ ইউজারের তথ্য সংগ্রহ করা যায়নি।", threadID, messageID);
  }
};
