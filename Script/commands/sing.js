const fs = require("fs");
const path = require("path");
const {
  YOUTUBE_URL_RE,
  extractVideoId,
  searchYouTube,
  downloadThumbnail,
  downloadMedia
} = require("../../utils/youtube");

module.exports.config = {
  name: "sing",
  version: "3.0.0",
  aliases: ["play"],
  credits: "Al Mamun khan",
  countDown: 5,
  hasPermssion: 0,
  description: "Download audio from YouTube",
  commandCategory: "media",
  usages: "{pn} [<song name>|<song link>]"
};

module.exports.run = async ({ api, args, event }) => {
  const query = args.join(" ").replace("?feature=share", "").trim();
  if (!query) {
    return api.sendMessage("❌ Please enter a song name or YouTube link.", event.threadID, event.messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });

  if (YOUTUBE_URL_RE.test(query) || extractVideoId(query)) {
    try {
      const res = await downloadMedia({ queryOrUrl: query, mode: "audio", outDir: cacheDir });
      if (res.ok && res.filePath) {
        return api.sendMessage(
          { body: `🎵 ${res.meta.title}`, attachment: fs.createReadStream(res.filePath) },
          event.threadID,
          () => { try { fs.unlinkSync(res.filePath); } catch {} },
          event.messageID
        );
      }
      return api.sendMessage(
        `⚠️ Could not fetch audio directly.\n🎵 ${res.meta.title}\n🔗 ${res.meta.url}`,
        event.threadID,
        event.messageID
      );
    } catch (err) {
      return api.sendMessage(`❌ Error: ${err.message}`, event.threadID, event.messageID);
    }
  }

  try {
    const result = await searchYouTube(query, 6);
    if (!result.length) {
      return api.sendMessage(`⭕ No search results match: ${query}`, event.threadID, event.messageID);
    }

    let msg = "";
    const thumbPaths = [];
    for (let i = 0; i < result.length; i++) {
      const info = result[i];
      msg += `${i + 1}. ${info.title}\n⏱️ ${info.timestamp} | 📺 ${info.author}\n\n`;
      const tp = await downloadThumbnail(info.thumbnail, path.join(cacheDir, `sing_s_${Date.now()}_${i}.jpg`));
      if (tp) thumbPaths.push(tp);
    }

    return api.sendMessage(
      {
        body: `${msg}Reply with a number (1-${result.length}) to listen.`,
        attachment: thumbPaths.length ? thumbPaths.map((p) => fs.createReadStream(p)) : undefined
      },
      event.threadID,
      (err, info) => {
        for (const p of thumbPaths) try { fs.unlinkSync(p); } catch {}
        if (err || !info) return;
        global.client.handleReply.push({
          name: this.config.name,
          messageID: info.messageID,
          author: event.senderID,
          result
        });
      },
      event.messageID
    );
  } catch (err) {
    return api.sendMessage(`❌ An error occurred: ${err.message}`, event.threadID, event.messageID);
  }
};

module.exports.handleReply = async ({ event, api, handleReply }) => {
  if (handleReply.author && handleReply.author !== event.senderID) return;
  const choice = parseInt(String(event.body || "").trim(), 10);
  const { result } = handleReply;
  if (isNaN(choice) || choice <= 0 || choice > result.length) {
    return api.sendMessage(`Please enter a number between 1 and ${result.length}.`, event.threadID, event.messageID);
  }

  const selected = result[choice - 1];
  try { await api.unsendMessage(handleReply.messageID); } catch {}
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });

  try {
    const res = await downloadMedia({ queryOrUrl: selected.url, mode: "audio", outDir: cacheDir });
    if (res.ok && res.filePath) {
      return api.sendMessage(
        { body: `• Title: ${selected.title}\n• Source: ${res.source === "soundcloud-fallback" ? "Audio Mirror" : "YouTube"}`, attachment: fs.createReadStream(res.filePath) },
        event.threadID,
        () => { try { fs.unlinkSync(res.filePath); } catch {} },
        event.messageID
      );
    }
    return api.sendMessage(
      `⚠️ Direct audio stream could not be fetched (${res.error || "blocked"}).\n🎵 ${selected.title}\n🔗 ${selected.url}\n💡 Admin Console > YouTube Cookies থেকে ফিক্স করতে পারবেন।`,
      event.threadID,
      event.messageID
    );
  } catch (err) {
    return api.sendMessage(`❌ Could not download audio: ${err.message}`, event.threadID, event.messageID);
  }
};
