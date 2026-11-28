const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { downloadMedia } = require("../../utils/youtube");

module.exports.config = {
  name: "videomix",
  version: "12.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Send a random themed SFW short video",
  commandCategory: "video",
  usages: "videomix",
  cooldowns: 15
};

const ENDPOINTS = [
  "/video/status",
  "/video/sad",
  "/video/baby",
  "/video/love",
  "/video/ff",
  "/video/shairi",
  "/video/humaiyun",
  "/video/islam",
  "/video/anime",
  "/video/short",
  "/video/lofi",
  "/video/happy",
  "/video/football",
  "/video/funny"
];

module.exports.run = async function ({ api, event }) {
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const filePath = path.join(cacheDir, `videomix_${Date.now()}.mp4`);

  try {
    const apis = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json", { timeout: 8000 });
    const videoBase = apis.data && apis.data.api;
    if (videoBase) {
      const endpoint = ENDPOINTS[Math.floor(Math.random() * ENDPOINTS.length)];
      const res = await axios.get(`${videoBase}${endpoint}`, { timeout: 10000 });
      const mediaUrl = res.data && (res.data.data || res.data.url);
      if (mediaUrl) {
        const videoBuf = await axios.get(mediaUrl, { responseType: "arraybuffer", timeout: 15000 });
        fs.writeFileSync(filePath, Buffer.from(videoBuf.data));
        return api.sendMessage(
          {
            body: `🎬 𝐕𝐢𝐝𝐞𝐨 𝐌𝐈𝐗\n${res.data.shaon || "Al Mamun khan (@hunterking42)"}\nTotal: ${res.data.count || "-"}`,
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
    const res = await downloadMedia({ queryOrUrl: "aesthetic status video clip", mode: "video", outDir: cacheDir });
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
    return api.sendMessage(`❌ Unable to fetch video mix right now: ${err.message}`, event.threadID, event.messageID);
  }
};
