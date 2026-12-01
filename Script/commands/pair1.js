const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "pair1",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Pair with someone in the group",
  commandCategory: "Love",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, Users }) {
  const { threadID, messageID, senderID, mentions } = event;

  try {
    const rates = ["21%", "67%", "19%", "37%", "17%", "96%", "52%", "62%", "76%", "83%", "100%", "99%", "48%"];
    const matchRate = rates[Math.floor(Math.random() * rates.length)];

    const senderName = (await Users.getNameUser(senderID)) || "User 1";
    let partnerID = Object.keys(mentions || {})[0];
    if (!partnerID) {
      const threadInfo = await api.getThreadInfo(threadID);
      const participants = (threadInfo?.participantIDs || []).filter((id) => id !== senderID);
      if (!participants.length) {
        return api.sendMessage("গ্রুপে অন্য কোনো সদস্য পাওয়া যায়নি।", threadID, messageID);
      }
      partnerID = participants[Math.floor(Math.random() * participants.length)];
    }
    const partnerName = (await Users.getNameUser(partnerID)) || "User 2";

    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `pair1_${senderID}_${partnerID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "pairing.jpg"),
      templateUrl: "https://i.pinimg.com/736x/15/fa/9d/15fa9d71cdd07486bb6f728dae2fb264.jpg",
      pos1: { x: 355, y: 100, w: 85, h: 85 },
      pos2: { x: 250, y: 140, w: 75, h: 75 },
      uid1: senderID,
      uid2: partnerID,
      name1: senderName,
      name2: partnerName,
      title: `PAIRING ODDS · ${matchRate}`,
      subtitle: `${senderName} ❤️ ${partnerName}`,
      accent: "#f43f5e",
      badge: "💖"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `🎉 অভিনন্দন! ${senderName} এবং ${partnerName} এর জুটি মিলেছে!\n💕 Pair odds: ${matchRate}`,
        mentions: [
          { id: senderID, tag: senderName },
          { id: partnerID, tag: partnerName }
        ],
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch (err) {
    return api.sendMessage("পেয়ারিং কার্ড তৈরি করা যায়নি।", threadID, messageID);
  }
};