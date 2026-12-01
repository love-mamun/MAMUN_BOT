const fs = require("fs-extra");
const path = require("path");
const { renderPairTemplateCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "hugv3",
  version: "7.4.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Send a warm hug card to a mentioned friend",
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
    const senderName = (await Users.getNameUser(senderID)) || "Friend";
    const targetName = String(mentions[targetID] || "Friend").replace("@", "").trim();
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `hugv3_${senderID}_${targetID}_${Date.now()}.png`);

    const buf = await renderPairTemplateCard({
      cacheFile: path.join(outDir, "canvas", "hugv3.png"),
      templateUrl: "https://i.imgur.com/7lPqHjw.jpg",
      pos1: { x: 200, y: 50, w: 220, h: 220 },
      pos2: { x: 490, y: 200, w: 220, h: 220 },
      uid1: senderID,
      uid2: targetID,
      name1: senderName,
      name2: targetName,
      title: "WARM HUG",
      subtitle: `${senderName} sent a warm hug to ${targetName}`,
      accent: "#fb7185",
      badge: "🤗"
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `🤗 ${senderName} ভালোবাসা ভরা আলিঙ্গন পাঠালো ${targetName}-কে!`,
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
