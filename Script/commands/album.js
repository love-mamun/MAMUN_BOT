const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { downloadMedia } = require("../../utils/youtube");

module.exports.config = {
  name: "album",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Send curated SFW video clips by category",
  commandCategory: "media",
  usages: "[reply with 1-15]",
  cooldowns: 5
};

const CATEGORIES = {
  "1": { endpoint: "/video/islam", label: "Islamic Video", fallbackQuery: "islamic status nasheed short" },
  "2": { endpoint: "/video/anime", label: "Anime Edit", fallbackQuery: "anime aesthetic edit short" },
  "3": { endpoint: "/video/shairi", label: "Shairi Video", fallbackQuery: "bangla shairi status short" },
  "4": { endpoint: "/video/short", label: "Short Clip", fallbackQuery: "trending nature aesthetic short" },
  "5": { endpoint: "/video/sad", label: "Sad Status", fallbackQuery: "emotional sad lofi status short" },
  "6": { endpoint: "/video/status", label: "Status Video", fallbackQuery: "whatsapp status aesthetic clip" },
  "7": { endpoint: "/video/football", label: "Football Highlights", fallbackQuery: "football skills edit short" },
  "8": { endpoint: "/video/funny", label: "Funny Clip", fallbackQuery: "funny cats wholesome clip" },
  "9": { endpoint: "/video/love", label: "Romantic Status", fallbackQuery: "wholesome love song status clip" },
  "10": { endpoint: "/video/cpl", label: "Couple Status", fallbackQuery: "cute couple aesthetic status" },
  "11": { endpoint: "/video/baby", label: "Cute Baby Clip", fallbackQuery: "cute baby laughing clip" },
  "12": { endpoint: "/video/ff", label: "Free Fire Edit", fallbackQuery: "free fire gameplay highlights short" },
  "13": { endpoint: "/video/lofi", label: "Lofi Vibes", fallbackQuery: "lofi rain aesthetic night clip" },
  "14": { endpoint: "/video/happy", label: "Happy Vibes", fallbackQuery: "happy upbeat aesthetic short" },
  "15": { endpoint: "/video/humaiyun", label: "Humayun Ahmed Clip", fallbackQuery: "humayun ahmed natok emotional scene" }
};

module.exports.run = async function ({ event, api }) {
  const menuText = `╭─── 🎥 𝐀𝐋𝐁𝐔𝐌 𝐕𝐈𝐃𝐄𝐎 🎥 ───╮

🔹 1. Islamic Video
🔹 2. Anime Video
🔹 3. Shairi Video
🔹 4. Short Video
🔹 5. Sad Video
🔹 6. Status Video
🔹 7. Football Video
🔹 8. Funny Video
🔹 9. Love Video
🔹 10. Couple Video
🔹 11. Cute Baby Video
🔹 12. Free Fire Video
🔹 13. Lofi Video
🔹 14. Happy Video
🔹 15. Humayun Sir Video

💠 OWNER: Al Mamun khan (@hunterking42)
━━━━━━━━━━━━━━━━━━━━━
Reply to this message with a category number (1-15).`;

  return api.sendMessage(
    menuText,
    event.threadID,
    (err, info) => {
      if (err || !info) return;
      global.client.handleReply.push({
        name: this.config.name,
        messageID: info.messageID,
        author: event.senderID,
        type: "album"
      });
    },
    event.messageID
  );
};

module.exports.handleReply = async ({ api, event, handleReply }) => {
  if (handleReply.type !== "album") return;
  if (handleReply.author && handleReply.author !== event.senderID) return;

  const choice = String(event.body || "").trim();
  const cat = CATEGORIES[choice];
  if (!cat) {
    return api.sendMessage("Please reply with a valid category number between 1 and 15.", event.threadID, event.messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `album_${choice}_${Date.now()}.mp4`);

  try {
    const apiList = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json", { timeout: 8000 });
    const baseApi = apiList.data && apiList.data.api;
    if (baseApi) {
      const res = await axios.get(`${baseApi}${cat.endpoint}`, { timeout: 10000 });
      const mediaUrl = res.data && (res.data.data || res.data.url);
      if (mediaUrl) {
        const videoBuf = await axios.get(mediaUrl, { responseType: "arraybuffer", timeout: 15000 });
        fs.writeFileSync(outPath, Buffer.from(videoBuf.data));
        return api.sendMessage(
          {
            body: `🎬 ${cat.label}\n${res.data.shaon || "Al Mamun khan (@hunterking42)"}\nTotal: ${res.data.count || "-"}`,
            attachment: fs.createReadStream(outPath)
          },
          event.threadID,
          () => { try { fs.unlinkSync(outPath); } catch {} },
          event.messageID
        );
      }
    }
  } catch {
    // Fall back to utils/youtube.js search/meta
  }

  try {
    const res = await downloadMedia({ queryOrUrl: cat.fallbackQuery, mode: "video", outDir: cacheDir });
    if (res.ok && res.filePath) {
      return api.sendMessage(
        { body: `🎬 ${cat.label}: ${res.meta.title}`, attachment: fs.createReadStream(res.filePath) },
        event.threadID,
        () => { try { fs.unlinkSync(res.filePath); } catch {} },
        event.messageID
      );
    }
    return api.sendMessage(
      `🎬 ${cat.label}\n• Title: ${res.meta.title}\n• Link: ${res.meta.url}`,
      event.threadID,
      event.messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to load ${cat.label}: ${err.message}`, event.threadID, event.messageID);
  }
};
