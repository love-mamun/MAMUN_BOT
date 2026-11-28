const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { downloadMedia } = require("../../utils/youtube");

module.exports.config = {
  name: "random",
  version: "12.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Send a random clean short video clip",
  commandCategory: "video",
  usages: "random",
  cooldowns: 15
};

module.exports.run = async function ({ api, event }) {
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const filePath = path.join(cacheDir, `random_${Date.now()}.mp4`);

  try {
    const apis = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json", { timeout: 8000 });
    const videoBase = apis.data && apis.data.api;
    if (videoBase) {
      const res = await axios.get(`${videoBase}/video/random`, { timeout: 10000 });
      if (res.data && res.data.url) {
        const videoBuf = await axios.get(res.data.url, { responseType: "arraybuffer", timeout: 15000 });
        fs.writeFileSync(filePath, Buffer.from(videoBuf.data));
        return api.sendMessage(
          {
            body: `🎬 𝐑𝐀𝐍𝐃𝐎𝐌 𝐌𝐈𝐗\nAdded by: [${res.data.name || "Community"}]\nTotal: ${res.data.count || "-"}\n\nAl Mamun khan (@hunterking42)`,
            attachment: fs.createReadStream(filePath)
          },
          event.threadID,
          () => { try { fs.unlinkSync(filePath); } catch {} },
          event.messageID
        );
      }
    }
  } catch {
    // Fall back to utils/youtube.js
  }

  try {
    const res = await downloadMedia({ queryOrUrl: "bangla lofi aesthetic short status", mode: "video", outDir: cacheDir });
    if (res.ok && res.filePath) {
      return api.sendMessage(
        { body: `🎬 ${res.meta.title}`, attachment: fs.createReadStream(res.filePath) },
        event.threadID,
        () => { try { fs.unlinkSync(res.filePath); } catch {} },
        event.messageID
      );
    }
    return api.sendMessage(`🎬 ${res.meta.title}\n🔗 ${res.meta.url}`, event.threadID, event.messageID);
  } catch (err) {
    return api.sendMessage(`❌ Unable to fetch random clip right now: ${err.message}`, event.threadID, event.messageID);
  }
};
