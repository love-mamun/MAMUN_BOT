const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "hack",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Playful fun prank cyber-scan card (not real hacking)",
  commandCategory: "hack",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, Users }) {
  const { threadID, messageID, senderID, mentions } = event;
  const targetID = Object.keys(mentions || {})[0] || senderID;

  try {
    const name = (await Users.getNameUser(targetID)) || "Friend";
    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `hack_${targetID}_${Date.now()}.png`);

    const buf = await renderQuoteBoardCard({
      title: `CYBER SCAN PRANK · ${name.toUpperCase()}`,
      subtitle: "100% Harmless Fun Simulation",
      text: `Target: ${name}\nStatus: 100% Awesome Friend Found!\nSecurity Level: Maximum 🛡️`,
      theme: "slate",
      uid: targetID
    });
    fs.writeFileSync(outPath, buf);

    return api.sendMessage(
      {
        body: `💻 মজার স্ক্যান সম্পূর্ণ! ${name} একদম নিরাপদ আছে 😄`,
        mentions: [{ tag: name, id: targetID }],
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
