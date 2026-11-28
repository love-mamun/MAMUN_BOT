const fs = require("fs-extra");
const path = require("path");
const { enhanceImageLocal } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "hd",
  version: "3.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Enhance photo quality to HD",
  commandCategory: "no prefix",
  usages: "Reply to a photo to enhance image",
  cooldowns: 2
};

async function processHd(api, event, args = []) {
  const { threadID, messageID, messageReply } = event;
  const photoUrl =
    (messageReply &&
      Array.isArray(messageReply.attachments) &&
      messageReply.attachments[0] &&
      messageReply.attachments[0].url) ||
    args.join(" ").trim();

  if (!photoUrl || !/^https?:\/\//i.test(photoUrl)) {
    return api.sendMessage(
      "•┄┅════❁🌺❁════┅┄•\nআসসালামু আলাইকুম-!!🖤💫\nযে ছবিটি HD করতে চান সেই ছবিতে রিপ্লাই দিয়ে hd লিখুন।\n•┄┅════❁🌺❁════┅┄•",
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `hd_${Date.now()}.jpg`);

  try {
    await enhanceImageLocal(photoUrl, outPath);
    return api.sendMessage(
      {
        body: "╭•┄┅════❁🌺❁════┅┄•╮\nআপনার ছবিটি HD তে রূপান্তরিত করা হলো ✨\n╰•┄┅════❁🌺❁════┅┄•╯",
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (error) {
    return api.sendMessage(`Error processing image: ${error.message}`, threadID, messageID);
  }
}

module.exports.handleEvent = async function ({ api, event }) {
  if (!event.body || typeof event.body !== "string") return;
  const trimmed = event.body.trim();
  if (!/^hd(\s|$)/i.test(trimmed)) return;
  const parts = trimmed.split(/\s+/).slice(1);
  return processHd(api, event, parts);
};

module.exports.run = async function ({ api, event, args }) {
  return processHd(api, event, args);
};