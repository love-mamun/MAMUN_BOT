const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "yaar",
  version: "7.4.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Best friend bond card from mention",
  commandCategory: "png",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0];
  if (!targetID) {
    return api.sendMessage("দয়া করে ১ জন বন্ধুকে মেনশন করুন! / Please mention 1 friend.", threadID, messageID);
  }

  try {
    const senderName = (await Users.getNameUser(senderID)) || "Friend";
    const targetName = String(mentions[targetID] || "Bestie").replace("@", "").trim();
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `yaar_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "Bbro.png"),
      templateUrl: "https://i.imgur.com/2bY5bSV.jpg",
      pos1: { x: 93, y: 111, w: 191, h: 191 },
      pos2: { x: 434, y: 107, w: 190, h: 190 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "BEST FRIENDS FOREVER",
      subtitle: "প্রাণের বন্ধু · True Friendship",
      accent: "#f59e0b",
      badge: "🤝"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `✧•❁ বন্ধুত্বের বন্ধন ❁•✧\n${senderName} ❤️ ${targetName}\nচিরদিনের সেরা বন্ধু! 🤝`,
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