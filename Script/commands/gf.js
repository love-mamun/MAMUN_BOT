const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "gf",
  version: "7.4.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Sweet pairing card from mention",
  commandCategory: "img",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0];
  if (!targetID) {
    return api.sendMessage("দয়া করে একজনকে মেনশন করুন / Please mention 1 person.", threadID, messageID);
  }

  try {
    const senderName = (await Users.getNameUser(senderID)) || "User 1";
    const targetName = String(mentions[targetID] || "User 2").replace("@", "").trim();
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `gf_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "arr2.png"),
      templateUrl: "https://i.imgur.com/iaOiAXe.jpeg",
      pos1: { x: 70, y: 110, w: 200, h: 200 },
      pos2: { x: 465, y: 110, w: 200, h: 200 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "SWEET PAIRING",
      subtitle: `${senderName} ❤️ ${targetName}`,
      accent: "#f43f5e",
      badge: "💑"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `✿┈┈┈┈┈┈༺♡༻┈┈┈┈┈┈✿\n   জোড়া লাগানো সম্পূর্ণ!\n✿┈┈┈┈┈┈༺♡༻┈┈┈┈┈┈✿\n💑 ${senderName} ❤️ ${targetName} — চিরদিনের সেরা জুটি!`,
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch (err) {
    return api.sendMessage("কার্ড তৈরি করা যায়নি, আবার চেষ্টা করুন।", threadID, messageID);
  }
};