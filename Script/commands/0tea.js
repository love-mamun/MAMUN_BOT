const fs = require("fs");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "tea",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Tea break greeting card",
  commandCategory: "no prefix",
  usages: "tea",
  cooldowns: 5
};

async function sendTeaReply(api, event) {
  const { threadID, messageID, senderID } = event;
  try { api.setMessageReaction("🫖", messageID, () => {}, true); } catch {}
  const videoPath = path.join(__dirname, "noprefix", "tea.mp4");
  if (fs.existsSync(videoPath)) {
    return api.sendMessage(
      { body: "এই নাও গরম চা! ☕😊", attachment: fs.createReadStream(videoPath) },
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `tea_${Date.now()}.png`);
  try {
    const buf = await renderQuoteBoardCard({
      title: "TEA BREAK ☕",
      subtitle: "MAMUN_BOT",
      text: "এক কাপ গরম চা হয়ে যাক! আড্ডা আর চায়ে দিনটা জমে উঠুক।",
      theme: "gold",
      uid: senderID
    });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: "এই নাও গরম চা! ☕😊", attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("এই নাও গরম চা! ☕😊", threadID, messageID);
  }
}

module.exports.handleEvent = async ({ api, event }) => {
  const body = String(event.body || "").trim().toLowerCase();
  if (/^(tea|cha|চা)\b/.test(body)) {
    return sendTeaReply(api, event);
  }
};

module.exports.run = async ({ api, event }) => {
  return sendTeaReply(api, event);
};