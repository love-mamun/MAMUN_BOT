const fs = require("fs");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "women",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Classic coffee meme reaction card",
  commandCategory: "no prefix",
  usages: "women",
  cooldowns: 5
};

async function sendWomenReply(api, event) {
  const { threadID, messageID, senderID } = event;
  try { api.setMessageReaction("☕", messageID, () => {}, true); } catch {}
  const videoPath = path.join(__dirname, "noprefix", "wn.mp4");
  if (fs.existsSync(videoPath)) {
    return api.sendMessage(
      { body: "Haha ☕😄", attachment: fs.createReadStream(videoPath) },
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `women_${Date.now()}.png`);
  try {
    const buf = await renderQuoteBoardCard({
      title: "COFFEE MOMENT ☕",
      subtitle: "MAMUN_BOT",
      text: "Grab a coffee and enjoy the chat!",
      theme: "gold",
      uid: senderID
    });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: "Haha ☕😄", attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("Haha ☕😄", threadID, messageID);
  }
}

module.exports.handleEvent = async ({ api, event }) => {
  const body = String(event.body || "").trim().toLowerCase();
  if (/^(women|☕)\b/.test(body)) {
    return sendWomenReply(api, event);
  }
};

module.exports.run = async ({ api, event }) => {
  return sendWomenReply(api, event);
};