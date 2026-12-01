const fs = require("fs");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "wednesday",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Wednesday Addams themed greeting card",
  commandCategory: "no prefix",
  usages: "wednesday",
  cooldowns: 5
};

async function sendWednesdayReply(api, event) {
  const { threadID, messageID, senderID } = event;
  try { api.setMessageReaction("🧛🏻‍♀️", messageID, () => {}, true); } catch {}
  const videoPath = path.join(__dirname, "noprefix", "wednesday.mp4");
  if (fs.existsSync(videoPath)) {
    return api.sendMessage(
      { body: "Wednesday Vibes 🧛🏻‍♀️", attachment: fs.createReadStream(videoPath) },
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `wednesday_${Date.now()}.png`);
  try {
    const buf = await renderQuoteBoardCard({
      title: "WEDNESDAY VIBES 🧛🏻‍♀️",
      subtitle: "MAMUN_BOT",
      text: "Stay mysterious, stay sharp. Happy Wednesday!",
      theme: "slate",
      uid: senderID
    });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: "Wednesday Vibes 🧛🏻‍♀️", attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("Wednesday Vibes 🧛🏻‍♀️", threadID, messageID);
  }
}

module.exports.handleEvent = async ({ api, event }) => {
  const body = String(event.body || "").trim().toLowerCase();
  if (body.startsWith("wednesday")) {
    return sendWednesdayReply(api, event);
  }
};

module.exports.run = async ({ api, event }) => {
  return sendWednesdayReply(api, event);
};