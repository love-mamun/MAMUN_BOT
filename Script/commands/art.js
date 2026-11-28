const fs = require("fs-extra");
const path = require("path");
const Jimp = require("jimp");
const { fetchImageBuffer } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "art",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Apply artistic illustration filter to a replied image",
  commandCategory: "editing",
  usages: "reply to an image",
  cooldowns: 5
};

module.exports.run = async ({ api, event }) => {
  const { messageReply, threadID, messageID } = event;
  if (!messageReply || !Array.isArray(messageReply.attachments) || messageReply.attachments.length === 0) {
    return api.sendMessage("❌ অনুগ্রহ করে কোনো একটি ছবির রিপ্লাই দিন।", threadID, messageID);
  }

  const url = messageReply.attachments[0].url;
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `artify_${Date.now()}.jpg`);

  try {
    const buf = await fetchImageBuffer(url);
    const image = await Jimp.read(buf);
    image
      .posterize(7)
      .contrast(0.22)
      .color([{ apply: "saturate", params: [35] }]);
    await image.writeAsync(outPath);

    return api.sendMessage(
      {
        body: "✅ Artistic illustration effect applied!",
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    try { fs.unlinkSync(outPath); } catch {}
    return api.sendMessage(`❌ কিছু একটা ভুল হয়েছে: ${err.message}`, threadID, messageID);
  }
};
