const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "married",
  version: "3.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Wedding frame card with mentioned friend",
  commandCategory: "img",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0];
  if (!targetID) {
    return api.sendMessage("দয়া করে ১ জনকে মেনশন করুন / Please mention 1 person.", threadID, messageID);
  }

  try {
    const senderName = (await Users.getNameUser(senderID)) || "User 1";
    const targetName = String(mentions[targetID] || "User 2").replace("@", "").trim();
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `married_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "married.png"),
      templateUrl: "https://i.imgur.com/txnRTKf.png",
      pos1: { x: 1520, y: 210, w: 170, h: 170 },
      pos2: { x: 980, y: 300, w: 170, h: 170 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "HAPPILY MARRIED",
      subtitle: `${senderName} & ${targetName}`,
      accent: "#f59e0b",
      badge: "💍"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `💍 শুভ বিবাহ! ${senderName} ❤️ ${targetName}`,
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch (err) {
    return api.sendMessage("কার্ড তৈরি করা যায়নি।", threadID, messageID);
  }
};
