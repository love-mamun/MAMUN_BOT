const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "toilet",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Fun prank card for a mentioned friend",
  commandCategory: "Image",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0];
  if (!targetID) {
    return api.sendMessage("দয়া করে ১ জনকে মেনশন করুন / Please tag 1 person.", threadID, messageID);
  }

  try {
    const senderName = (await Users.getNameUser(senderID)) || "Friend";
    const targetName = String(mentions[targetID] || "Friend").replace("@", "").trim();
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `toilet_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "toilet.png"),
      templateUrl: "https://i.imgur.com/BtSlsSS.jpg",
      resizeTo: [292, 345],
      pos1: { x: 100, y: 200, w: 70, h: 70 },
      pos2: { x: 100, y: 200, w: 70, h: 70 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "FUN PRANK CARD",
      subtitle: `${targetName}, time to chill here!`,
      accent: "#06b6d4",
      badge: "🚽"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `🚽 মজার প্র্যাঙ্ক কার্ড! (${targetName})`,
        mentions: [{ tag: targetName, id: targetID }],
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch (err) {
    return api.sendMessage("কার্ড তৈরি করতে সমস্যা হয়েছে।", threadID, messageID);
  }
};