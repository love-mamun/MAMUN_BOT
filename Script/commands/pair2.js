const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "pair2",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Random pairing card (500 coins)",
  commandCategory: "Love",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, Users, Currencies }) {
  const { threadID, messageID, senderID, mentions } = event;
  const prefix = global.config?.PREFIX || "/";

  try {
    const data = await Currencies.getData(senderID);
    const money = Number(data?.money || 0);
    if (money < 500) {
      return api.sendMessage(
        `পেয়ারিং করতে ৫০০ কয়েন লাগবে! ${prefix}work ব্যবহার করে কয়েন আয় করুন।`,
        threadID,
        messageID
      );
    }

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

    await Currencies.setData(senderID, { money: money - 500 });

    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `pair2_${senderID}_${partnerID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      uid1: senderID,
      uid2: partnerID,
      name1: senderName,
      name2: partnerName,
      title: `LUCKY PAIR · ${matchRate}`,
      subtitle: `${senderName} ❤️ ${partnerName}`,
      accent: "#ec4899",
      badge: "💞"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `💞 পেয়ারিং সম্পন্ন হয়েছে (৫০০ কয়েন খরচ)!\n❤️ Match Score: ${matchRate}\n${senderName} ❤️ ${partnerName}`,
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