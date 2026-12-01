const fs = require("fs-extra");
const path = require("path");
const moment = require("moment-timezone");
const { fetchAvatarSafe } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "s",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Show quick user profile, Dhaka time & bot uptime",
  commandCategory: "profile",
  usages: "[@mention]",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0] || senderID;

  try {
    const name = (await Users.getNameUser(targetID)) || "User";
    const now = moment.tz("Asia/Dhaka");
    const dateStr = now.format("DD/MM/YYYY");
    const timeStr = now.format("hh:mm:ss A");
    const dayName = now.format("dddd");
    const s = process.uptime();
    const uptime = [
      Math.floor(s / 3600),
      Math.floor((s % 3600) / 60),
      Math.floor(s % 60)
    ]
      .map((v) => String(v).padStart(2, "0"))
      .join(":");

    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `s_${targetID}_${Date.now()}.png`);
    const avBuf = await fetchAvatarSafe(targetID, name, 512);
    fs.writeFileSync(outPath, avBuf);

    return api.sendMessage(
      {
        body: `👤 Name: ${name}\n🆔 UID: ${targetID}\n📅 Date: ${dateStr} (${dayName})\n🕒 Dhaka Time: ${timeStr}\n⏱️ Bot Uptime: ${uptime}\n•┄┅════❁🌺❁════┅┄•`,
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("প্রোফাইল তথ্য লোড করা যায়নি।", threadID, messageID);
  }
};