const fs = require("fs-extra");
const path = require("path");
const { enhanceImageLocal } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "4k",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  premium: false,
  description: "Enhance & upscale photo to crisp HD/4K locally",
  commandCategory: "without prefix",
  usages: "reply image",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, messageReply } = event;
  const imageUrl =
    (messageReply &&
      Array.isArray(messageReply.attachments) &&
      messageReply.attachments[0] &&
      messageReply.attachments[0].url) ||
    args.join(" ").trim();

  if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) {
    return api.sendMessage("Please reply to a photo to enhance it.", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `4k_${Date.now()}.jpg`);

  let waitMsg = null;
  try {
    waitMsg = await api.sendMessage("𝐏𝐥𝐞𝐚𝐬𝐞 𝐖𝐚𝐢𝐭... Enhancing image ✨", threadID);
    const result = await enhanceImageLocal(imageUrl, outPath);
    return api.sendMessage(
      {
        body: `✅ 𝐈𝐦𝐚𝐠𝐞 𝐄𝐧𝐡𝐚𝐧𝐜𝐞𝐝 (${result.width}x${result.height})`,
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => {
        try { fs.unlinkSync(outPath); } catch {}
        if (waitMsg && waitMsg.messageID) {
          try { api.unsendMessage(waitMsg.messageID); } catch {}
        }
      },
      messageID
    );
  } catch (err) {
    try { fs.unlinkSync(outPath); } catch {}
    return api.sendMessage(`Error processing image: ${err.message}`, threadID, messageID);
  }
};
