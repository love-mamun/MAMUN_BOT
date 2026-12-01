const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "pair",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Pair two users with a fun compatibility score",
  commandCategory: "Picture",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, Users }) {
  const { threadID, messageID, senderID, mentions } = event;

  try {
    const rates = ["21%", "67%", "19%", "37%", "17%", "96%", "52%", "62%", "76%", "83%", "100%", "99%", "48%", "88%"];
    const matchRate = rates[Math.floor(Math.random() * rates.length)];

    const senderName = (await Users.getNameUser(senderID)) || "User 1";
    let partnerID = Object.keys(mentions || {})[0];
    if (!partnerID) {
      const threadInfo = await api.getThreadInfo(threadID);
      const participants = (threadInfo?.participantIDs || []).filter((id) => id !== senderID);
      if (!participants.length) {
        return api.sendMessage("গ্রুপে পেয়ার করার মতো অন্য সদস্য পাওয়া যায়নি।", threadID, messageID);
      }
      partnerID = participants[Math.floor(Math.random() * participants.length)];
    }
    const partnerName = (await Users.getNameUser(partnerID)) || "User 2";

    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `pair_${senderID}_${partnerID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "pairing.png"),
      templateUrl: "https://i.postimg.cc/X7R3CLmb/267378493-3075346446127866-4722502659615516429-n.png",
      pos1: { x: 980, y: 200, w: 150, h: 150 },
      pos2: { x: 140, y: 200, w: 150, h: 150 },
      uid1: senderID,
      uid2: partnerID,
      name1: senderName,
      name2: partnerName,
      title: `PAIR MATCH · ${matchRate}`,
      subtitle: `${senderName} + ${partnerName}`,
      accent: "#ec4899",
      badge: "💘"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `🥰 চমৎকার জুটি / Successful Pairing!\n💕 Compatibility Score: ${matchRate}\n[${senderName} ❤️ ${partnerName}]`,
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
    return api.sendMessage("পেয়ারিং তৈরি করতে সমস্যা হয়েছে।", threadID, messageID);
  }
};
