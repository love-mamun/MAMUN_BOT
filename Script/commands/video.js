const fs = require("fs");
const path = require("path");
const {
  YOUTUBE_URL_RE,
  extractVideoId,
  searchYouTube,
  getVideoMeta,
  downloadThumbnail,
  downloadMedia
} = require("../../utils/youtube");

module.exports = {
  config: {
    name: "video",
    version: "2.0.0",
    credits: "Al Mamun khan",
    countDown: 5,
    hasPermssion: 0,
    description: "Download video, audio, and info from YouTube",
    category: "media",
    commandCategory: "media",
    usePrefix: true,
    prefix: true,
    usages: "{pn} [video|-v|audio|-a|info|-i] [<video name>|<video link>]"
  },

  run: async ({ api, args, event }) => {
    const { threadID, messageID, senderID } = event;
    let action = args[0] ? args[0].toLowerCase() : "-v";
    let rest = args.slice(1);
    if (!["-v", "video", "mp4", "-a", "audio", "mp3", "-i", "info"].includes(action)) {
      action = "-v";
      rest = args.slice(0);
    }

    const queryOrUrl = rest.join(" ").trim();
    if (!queryOrUrl) {
      return api.sendMessage("❌ Please provide a video name or YouTube URL.", threadID, messageID);
    }

    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });

    if (YOUTUBE_URL_RE.test(queryOrUrl) || extractVideoId(queryOrUrl)) {
      if (action === "-i" || action === "info") {
        const meta = await getVideoMeta(queryOrUrl);
        if (!meta) return api.sendMessage("❌ Video info not found.", threadID, messageID);
        const thumbPath = await downloadThumbnail(meta.thumbnail, path.join(cacheDir, `vid_i_${Date.now()}.jpg`));
        const body = `✨ Title: ${meta.title}\n⏳ Duration: ${meta.timestamp || "N/A"}\n👀 Views: ${meta.views}\n📢 Channel: ${meta.author}\n🔗 URL: ${meta.url}`;
        return api.sendMessage(
          thumbPath ? { body, attachment: fs.createReadStream(thumbPath) } : body,
          threadID,
          () => { if (thumbPath) try { fs.unlinkSync(thumbPath); } catch {} },
          messageID
        );
      }

      const mode = ["-v", "video", "mp4"].includes(action) ? "video" : "audio";
      try {
        const res = await downloadMedia({ queryOrUrl, mode, outDir: cacheDir });
        if (res.ok && res.filePath) {
          return api.sendMessage(
            { body: `• Title: ${res.meta.title}\n• Format: ${res.format || mode.toUpperCase()}`, attachment: fs.createReadStream(res.filePath) },
            threadID,
            () => { try { fs.unlinkSync(res.filePath); } catch {} },
            messageID
          );
        }
        const msg = `⚠️ Direct ${mode} download requires YOUTUBE_COOKIES on cloud hosts.\n• Title: ${res.meta.title}\n• Link: ${res.meta.url}`;
        return api.sendMessage(
          res.thumbnailPath ? { body: msg, attachment: fs.createReadStream(res.thumbnailPath) } : msg,
          threadID,
          () => { if (res.thumbnailPath) try { fs.unlinkSync(res.thumbnailPath); } catch {} },
          messageID
        );
      } catch (err) {
        return api.sendMessage(`❌ Failed to download: ${err.message}`, threadID, messageID);
      }
    }

    try {
      const searchResult = await searchYouTube(queryOrUrl, 6);
      if (!searchResult.length) {
        return api.sendMessage(`⭕ No results for keyword: ${queryOrUrl}`, threadID, messageID);
      }

      let msg = "";
      const thumbPaths = [];
      for (let i = 0; i < searchResult.length; i++) {
        const info = searchResult[i];
        msg += `${i + 1}. ${info.title}\n⏱️ ${info.timestamp} | 📺 ${info.author}\n\n`;
        const tp = await downloadThumbnail(info.thumbnail, path.join(cacheDir, `vid_s_${Date.now()}_${i}.jpg`));
        if (tp) thumbPaths.push(tp);
      }

      return api.sendMessage(
        {
          body: `${msg}👉 Reply with a number (1-${searchResult.length}) to download.`,
          attachment: thumbPaths.length ? thumbPaths.map((p) => fs.createReadStream(p)) : undefined
        },
        threadID,
        (err, info) => {
          for (const p of thumbPaths) try { fs.unlinkSync(p); } catch {}
          if (err || !info) return;
          global.client.handleReply.push({
            name: module.exports.config.name,
            messageID: info.messageID,
            author: senderID,
            result: searchResult,
            action
          });
        },
        messageID
      );
    } catch (err) {
      return api.sendMessage(`❌ Search error: ${err.message}`, threadID, messageID);
    }
  },

  handleReply: async ({ event, api, handleReply }) => {
    const { threadID, messageID, senderID, body } = event;
    if (senderID !== handleReply.author) return;
    const choice = parseInt(String(body || "").trim(), 10);
    const { result, action } = handleReply;
    if (isNaN(choice) || choice <= 0 || choice > result.length) {
      return api.sendMessage(`❌ Please reply with a valid number (1-${result.length}).`, threadID, messageID);
    }

    const selected = result[choice - 1];
    try { await api.unsendMessage(handleReply.messageID); } catch {}
    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });

    if (action === "-i" || action === "info") {
      const thumbPath = await downloadThumbnail(selected.thumbnail, path.join(cacheDir, `vid_ri_${Date.now()}.jpg`));
      const infoText = `✨ Title: ${selected.title}\n⏳ Duration: ${selected.timestamp}\n👀 Views: ${selected.views}\n📢 Channel: ${selected.author}\n🔗 URL: ${selected.url}`;
      return api.sendMessage(
        thumbPath ? { body: infoText, attachment: fs.createReadStream(thumbPath) } : infoText,
        threadID,
        () => { if (thumbPath) try { fs.unlinkSync(thumbPath); } catch {} },
        messageID
      );
    }

    const mode = ["-v", "video", "mp4"].includes(action) ? "video" : "audio";
    try {
      const res = await downloadMedia({ queryOrUrl: selected.url, mode, outDir: cacheDir });
      if (res.ok && res.filePath) {
        return api.sendMessage(
          { body: `• Title: ${selected.title}`, attachment: fs.createReadStream(res.filePath) },
          threadID,
          () => { try { fs.unlinkSync(res.filePath); } catch {} },
          messageID
        );
      }
      const fallbackMsg = `⚠️ Direct ${mode} stream unavailable without YOUTUBE_COOKIES.\n• Title: ${selected.title}\n• Link: ${selected.url}`;
      return api.sendMessage(
        res.thumbnailPath ? { body: fallbackMsg, attachment: fs.createReadStream(res.thumbnailPath) } : fallbackMsg,
        threadID,
        () => { if (res.thumbnailPath) try { fs.unlinkSync(res.thumbnailPath); } catch {} },
        messageID
      );
    } catch (err) {
      return api.sendMessage(`❌ Failed to download: ${err.message}`, threadID, messageID);
    }
  }
};
