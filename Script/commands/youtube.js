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
    name: "youtube",
    version: "2.0.0",
    credits: "Al Mamun khan",
    countDown: 5,
    hasPermssion: 0,
    description: "Download video, audio, and info from YouTube",
    category: "media",
    commandCategory: "media",
    usePrefix: true,
    prefix: true,
    usages:
      " {pn} [video|-v] [<video name>|<video link>]\n" +
      " {pn} [audio|-a] [<video name>|<video link>]\n" +
      " {pn} [info|-i] [<video name>|<video link>]"
  },

  run: async ({ api, args, event }) => {
    const { threadID, messageID, senderID } = event;
    if (!args[0]) {
      return api.sendMessage("❌ Please provide an action like -v, -a or -i, or a search query.", threadID, messageID);
    }

    let action = args[0].toLowerCase();
    let restArgs = args.slice(1);
    if (!["-v", "video", "mp4", "-a", "audio", "mp3", "-i", "info"].includes(action)) {
      action = "-v";
      restArgs = args.slice(0);
    }

    const queryOrUrl = restArgs.join(" ").trim();
    if (!queryOrUrl) {
      return api.sendMessage("❌ Please provide a video link or search keyword.", threadID, messageID);
    }

    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });

    if (YOUTUBE_URL_RE.test(queryOrUrl) || extractVideoId(queryOrUrl)) {
      if (action === "-i" || action === "info") {
        const meta = await getVideoMeta(queryOrUrl);
        if (!meta) return api.sendMessage("❌ Could not find info for that YouTube link.", threadID, messageID);
        const thumbPath = await downloadThumbnail(meta.thumbnail, path.join(cacheDir, `yt_info_${Date.now()}.jpg`));
        const body = `✨ Title: ${meta.title}\n⏳ Duration: ${meta.timestamp || "N/A"}\n👀 Views: ${meta.views || "N/A"}\n📢 Channel: ${meta.author}\n🔗 URL: ${meta.url}`;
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
            {
              body: `• Title: ${res.meta.title}\n• Format: ${res.format || mode.toUpperCase()} (${res.source === "soundcloud-fallback" ? "Audio Mirror" : "YouTube"})`,
              attachment: fs.createReadStream(res.filePath)
            },
            threadID,
            () => { try { fs.unlinkSync(res.filePath); } catch {} },
            messageID
          );
        }
        const infoBody = `⚠️ Direct ${mode} stream is currently blocked on this cloud IP. Add YOUTUBE_COOKIES in the Admin Console.\n• Title: ${res.meta.title}\n• Channel: ${res.meta.author}\n• Link: ${res.meta.url}`;
        return api.sendMessage(
          res.thumbnailPath ? { body: infoBody, attachment: fs.createReadStream(res.thumbnailPath) } : infoBody,
          threadID,
          () => { if (res.thumbnailPath) try { fs.unlinkSync(res.thumbnailPath); } catch {} },
          messageID
        );
      } catch (err) {
        return api.sendMessage(`❌ Failed to process request: ${err.message}`, threadID, messageID);
      }
    }

    try {
      const searchResult = await searchYouTube(queryOrUrl, 6);
      if (!searchResult.length) {
        return api.sendMessage(`⭕ No results found for: ${queryOrUrl}`, threadID, messageID);
      }

      let msg = "";
      const thumbPaths = [];
      for (let idx = 0; idx < searchResult.length; idx++) {
        const info = searchResult[idx];
        msg += `${idx + 1}. ${info.title}\n⏱️ ${info.timestamp} | 📺 ${info.author}\n\n`;
        const tp = await downloadThumbnail(info.thumbnail, path.join(cacheDir, `yt_s_${Date.now()}_${idx}.jpg`));
        if (tp) thumbPaths.push(tp);
      }

      const attachments = thumbPaths.map((p) => fs.createReadStream(p));
      return api.sendMessage(
        {
          body: `${msg}👉 Reply with a number (1-${searchResult.length}) to select.`,
          attachment: attachments.length ? attachments : undefined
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
      const thumbPath = await downloadThumbnail(selected.thumbnail, path.join(cacheDir, `yt_i_${Date.now()}.jpg`));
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
          {
            body: `• Title: ${selected.title}\n• Source: ${res.source === "soundcloud-fallback" ? "Audio Mirror" : "YouTube"}`,
            attachment: fs.createReadStream(res.filePath)
          },
          threadID,
          () => { try { fs.unlinkSync(res.filePath); } catch {} },
          messageID
        );
      }
      const fallbackMsg = `⚠️ Direct ${mode} download requires YOUTUBE_COOKIES on cloud hosts.\n• Title: ${selected.title}\n• Link: ${selected.url}`;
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
