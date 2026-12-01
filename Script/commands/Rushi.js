const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { fetchImageBuffer } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "rushia",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Random SFW Anime Artwork",
  commandCategory: "random-img",
  usages: "rushia",
  cooldowns: 3
};

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID } = event;
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `rushia_${Date.now()}.jpg`);

  try {
    let imgUrl = null;
    try {
      const res = await axios.get("https://api.waifu.pics/sfw/smile", { timeout: 7000 });
      imgUrl = res.data?.url || null;
    } catch {}

    if (!imgUrl) {
      imgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent("cute anime girl butterfly hairpins mint green hair sfw art")}?width=768&height=768&seed=${Date.now()}&nologo=true&safe=true`;
    }

    const buf = await fetchImageBuffer(imgUrl);
    fs.writeFileSync(outPath, buf);
    api.setMessageReaction("✅", messageID, () => {}, true);
    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch {
    api.setMessageReaction("☹️", messageID, () => {}, true);
    return api.sendMessage("There was a problem generating the photo, please try again.", threadID, messageID);
  }
};