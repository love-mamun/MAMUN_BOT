const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { fetchImageBuffer } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "kanna",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Cute SFW anime dragon/neko artwork",
  commandCategory: "random-img",
  usages: "kanna",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID } = event;
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `kanna_${Date.now()}.jpg`);

  try {
    let imgUrl = null;
    try {
      const res = await axios.get("https://api.waifu.pics/sfw/neko", { timeout: 7000 });
      imgUrl = res.data?.url || null;
    } catch {}

    if (!imgUrl) {
      imgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent("kawaii anime dragon girl cheerful sfw illustration")}?width=768&height=768&seed=${Date.now()}&nologo=true&safe=true`;
    }

    const buf = await fetchImageBuffer(imgUrl);
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: "🐉 Cute SFW Anime Art", attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Could not fetch image: ${err.message}`, threadID, messageID);
  }
};
