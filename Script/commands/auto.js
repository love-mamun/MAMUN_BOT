const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { YOUTUBE_URL_RE, downloadMedia } = require("../../utils/youtube");

const SUPPORTED_MEDIA_RE = /(?:youtube\.com|youtu\.be|tiktok\.com|vt\.tiktok\.com|facebook\.com|fb\.watch|instagram\.com|soundcloud\.com|vimeo\.com)/i;

module.exports = {
  config: {
    name: "autodl",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Al Mamun khan",
    description: "Automatically download supported media links pasted in chat",
    commandCategory: "media",
    usages: "",
    cooldowns: 5
  },
  run: async function ({ api, event }) {
    return api.sendMessage(
      "📥 চ্যাটে YouTube / TikTok / Facebook / Instagram লিংক পাঠালে অটো ডাউনলোড কাজ করে।\nPaste any YouTube, TikTok, FB, or IG link in chat for auto-download.",
      event.threadID,
      event.messageID
    );
  },
  handleEvent: async function ({ api, event }) {
    const content = String(event.body || "").trim();
    if (!/^https?:\/\/\S+/i.test(content)) return;
    if (!SUPPORTED_MEDIA_RE.test(content)) return;

    const urlMatch = content.match(/https?:\/\/\S+/i);
    const mediaUrl = urlMatch ? urlMatch[0] : content;
    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });

    try {
      api.setMessageReaction("⏳", event.messageID, () => {}, true);

      if (YOUTUBE_URL_RE.test(mediaUrl)) {
        const res = await downloadMedia({ queryOrUrl: mediaUrl, mode: "video", outDir: cacheDir });
        if (res.ok && res.filePath) {
          api.setMessageReaction("✅", event.messageID, () => {}, true);
          return api.sendMessage(
            {
              body: `📥 𝗔𝘂𝘁𝗼 𝗬𝗼𝘂𝗧𝘂𝗯𝗲 𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱\n🎬 ${res.meta.title}\n📦 Format: ${res.format || "MP4"} · Al Mamun khan (@hunterking42)`,
              attachment: fs.createReadStream(res.filePath)
            },
            event.threadID,
            () => { try { fs.unlinkSync(res.filePath); } catch {} },
            event.messageID
          );
        }
        api.setMessageReaction("⚠️", event.messageID, () => {}, true);
        if (res.thumbnailPath) try { fs.unlinkSync(res.thumbnailPath); } catch {}
        return;
      }

      const { alldown } = require("shaon-videos-downloader");
      const data = await alldown(mediaUrl);
      const videoUrl = data && (data.url || (data.data && data.data.high) || (data.data && data.data.low));
      if (!videoUrl || !/^https?:\/\//i.test(videoUrl)) return;

      const resp = await axios.get(videoUrl, { responseType: "arraybuffer", timeout: 25000 });
      const buf = Buffer.from(resp.data);
      if (buf.length < 1024 || buf.length > 24 * 1024 * 1024) return;

      const outPath = path.join(cacheDir, `auto_${Date.now()}_${event.senderID}.mp4`);
      fs.writeFileSync(outPath, buf);
      api.setMessageReaction("✅", event.messageID, () => {}, true);
      return api.sendMessage(
        {
          body: "📥⚡ 𝗔𝘂𝘁𝗼 𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝗲𝗿 ⚡\n🎬 Al Mamun khan (@hunterking42)",
          attachment: fs.createReadStream(outPath)
        },
        event.threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} },
        event.messageID
      );
    } catch {
      api.setMessageReaction("❌", event.messageID, () => {}, true);
    }
  }
};
