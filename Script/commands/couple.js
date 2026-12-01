const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "couple",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Create a couple frame with a mentioned friend",
  commandCategory: "Love",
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
    const outPath = path.join(outDir, `couple_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "seophi.png"),
      templateUrl: "https://i.imgur.com/hmKmmam.jpg",
      resizeTo: [1024, 712],
      pos1: { x: 527, y: 141, w: 200, h: 200 },
      pos2: { x: 389, y: 407, w: 200, h: 200 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "COUPLE FRAME",
      subtitle: `${senderName} & ${targetName}`,
      accent: "#ec4899",
      badge: "💞"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `💞 সুন্দর জুটি! ${senderName} ❤️ ${targetName}`,
        mentions: [{ tag: targetName, id: targetID }],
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