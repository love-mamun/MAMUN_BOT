const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "arrest",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Playfully arrest a friend you mention",
  commandCategory: "tagfun",
  usages: "[@mention]",
  cooldowns: 3
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0];
  if (!targetID) {
    return api.sendMessage("দয়া করে যাকে অ্যারেস্ট করতে চান তাকে মেনশন করুন! / Please mention 1 person.", threadID, messageID);
  }

  try {
    const senderName = (await Users.getNameUser(senderID)) || "Friend";
    const targetName = String(mentions[targetID] || "Target").replace("@", "").trim();
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `arrest_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "batgiam.png"),
      templateUrl: "https://i.imgur.com/ep1gG3r.png",
      resizeTo: [500, 500],
      pos1: { x: 375, y: 9, w: 100, h: 100 },
      pos2: { x: 160, y: 92, w: 100, h: 100 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "PLAYFUL ARREST",
      subtitle: `${senderName} caught ${targetName} in 4K!`,
      accent: "#ef4444",
      badge: "🚓"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `🚔 হাতে নাতে ধরা পড়েছে! ${targetName}, আর পালানোর সুযোগ নেই!\nMade by Al Mamun khan (@hunterking42)`,
        mentions: [{ tag: targetName, id: targetID }],
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch (err) {
    return api.sendMessage("কার্ড তৈরি করা যায়নি, পরে আবার চেষ্টা করুন।", threadID, messageID);
  }
};