const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "marriedv2",
  version: "3.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Anime wedding frame card with mentioned friend",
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
    const outPath = path.join(outDir, `marriedv2_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "marriedv02.png"),
      templateUrl: "https://i.ibb.co/mc9KNm1/1619885987-21-pibig-info-p-anime-romantika-svadba-anime-krasivo-24.jpg",
      pos1: { x: 55, y: 48, w: 100, h: 100 },
      pos2: { x: 190, y: 40, w: 100, h: 100 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "ANIME WEDDING FRAME",
      subtitle: `${senderName} ❤️ ${targetName}`,
      accent: "#fb7185",
      badge: "💒"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `💒 শুভ পরিণয়! ${senderName} ❤️ ${targetName}`,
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
