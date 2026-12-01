const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "date2",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Romantic evening date card with mentioned friend",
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
    const targetName = String(mentions[targetID] || "Partner").replace("@", "").trim();
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `date2_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "STARLIGHT DATE 🌙",
      subtitle: `${senderName} & ${targetName}`,
      accent: "#a855f7",
      badge: "🌙"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `🌙 সুন্দর সন্ধ্যা! ${senderName} ❤️ ${targetName}`,
        mentions: [{ tag: targetName, id: targetID }],
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("কার্ড তৈরি করা যায়নি।", threadID, messageID);
  }
};
