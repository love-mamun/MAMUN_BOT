const fs = require("fs");
const path = require("path");
const { downloadMedia } = require("../../utils/youtube");

module.exports = {
  config: {
    name: "music",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Al Mamun khan",
    description: "Download YouTube song/video from keyword search or link",
    commandCategory: "Media",
    usages: "[songName] [audio|video]",
    cooldowns: 5
  },

  run: async function ({ api, event, args }) {
    const tokens = [...args];
    let type = "audio";
    if (tokens.length > 1 && ["audio", "video"].includes(tokens[tokens.length - 1].toLowerCase())) {
      type = tokens.pop().toLowerCase();
    }
    const songName = tokens.join(" ").trim();
    if (!songName) {
      return api.sendMessage("❌ Please enter a song name or YouTube URL.", event.threadID, event.messageID);
    }

    const processingMessage = await api.sendMessage(
      "✅ Processing your request. Please wait...",
      event.threadID,
      null,
      event.messageID
    );

    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });

    try {
      api.setMessageReaction("⌛", event.messageID, () => {}, true);
      const res = await downloadMedia({ queryOrUrl: songName, mode: type, outDir: cacheDir });

      if (res.ok && res.filePath) {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        return api.sendMessage(
          {
            attachment: fs.createReadStream(res.filePath),
            body: `🖤 Title: ${res.meta.title}\n🎧 Format: ${res.format || type.toUpperCase()} (${res.source === "soundcloud-fallback" ? "Audio Mirror" : "YouTube"})`
          },
          event.threadID,
          () => {
            try { fs.unlinkSync(res.filePath); } catch {}
            if (processingMessage && processingMessage.messageID) {
              try { api.unsendMessage(processingMessage.messageID); } catch {}
            }
          },
          event.messageID
        );
      }

      api.setMessageReaction("⚠️", event.messageID, () => {}, true);
      const msg = `⚠️ Direct ${type} stream blocked on host. Update YouTube Cookies in Admin Console.\n🖤 Title: ${res.meta.title}\n🔗 Link: ${res.meta.url}`;
      return api.sendMessage(
        res.thumbnailPath ? { body: msg, attachment: fs.createReadStream(res.thumbnailPath) } : msg,
        event.threadID,
        () => {
          if (res.thumbnailPath) try { fs.unlinkSync(res.thumbnailPath); } catch {}
          if (processingMessage && processingMessage.messageID) {
            try { api.unsendMessage(processingMessage.messageID); } catch {}
          }
        },
        event.messageID
      );
    } catch (error) {
      return api.sendMessage(
        `Failed to download song: ${error.message}`,
        event.threadID,
        event.messageID
      );
    }
  }
};
