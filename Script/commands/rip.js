const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "rip",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Playful RIP meme prank card",
  commandCategory: "Picture",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0] || senderID;

  try {
    const name = (await Users.getNameUser(targetID)) || "Friend";
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `rip_${targetID}_${Date.now()}.png`);

    const buf = await renderQuoteBoardCard({
      title: `R.I.P ${name.toUpperCase()} 🪦`,
      subtitle: "Playful Meme Prank · Not Serious!",
      text: `${name} এখন কফিন ড্যান্সের ভিআইপি গেস্ট! 😄`,
      theme: "slate",
      uid: targetID
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      { body: `🪦 মজার মিম কার্ড (${name})!`, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("কার্ড তৈরি করা যায়নি।", threadID, messageID);
  }
};
