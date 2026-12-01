const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "wish",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Send a birthday wish card to a mentioned friend",
  commandCategory: "wish",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0] || senderID;

  try {
    const targetName = (await Users.getNameUser(targetID)) || "Friend";
    const senderName = (await Users.getNameUser(senderID)) || "Your Friend";
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `wish_${targetID}_${Date.now()}.png`);

    const buf = await renderQuoteBoardCard({
      title: `🎂 HAPPY BIRTHDAY ${targetName.toUpperCase()}!`,
      subtitle: `Warm wishes from ${senderName}`,
      text: `শুভ জন্মদিন ${targetName}! 🎉 আপনার সামনের প্রতিটি দিন আনন্দ, সুস্বাস্থ্য আর সাফল্যে ভরে উঠুক।`,
      theme: "gold",
      uid: targetID
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `🎂 শুভ জন্মদিন ${targetName}! 🎉\n— ${senderName} এর পক্ষ থেকে শুভেচ্ছা!`,
        mentions: [{ tag: targetName, id: targetID }],
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("শুভ জন্মদিন কার্ড তৈরি করা যায়নি।", threadID, messageID);
  }
};
