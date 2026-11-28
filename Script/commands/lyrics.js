const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const ytSearch = require("yt-search");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "lyrics",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Fetch lyrics of a song",
  commandCategory: "media",
  usages: "lyrics [song name or artist - song]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const query = args.join(" ").trim();
  if (!query) {
    return api.sendMessage("Please enter a song name (e.g. lyrics Alan Walker - Faded).", event.threadID, event.messageID);
  }

  let artist = "";
  let title = query;
  if (query.includes("-")) {
    const parts = query.split("-").map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      artist = parts[0];
      title = parts.slice(1).join(" - ");
    }
  }

  let foundLyrics = null;
  let displayTitle = title;
  let displayArtist = artist || "Unknown Artist";

  // 1. Try lyrics.ovh if artist & title known, or infer via yt-search
  try {
    if (!artist) {
      const yt = await ytSearch(query).catch(() => null);
      const top = yt && yt.videos && yt.videos[0];
      if (top) {
        displayTitle = top.title;
        if (top.title.includes("-")) {
          const split = top.title.split("-").map((s) => s.trim());
          artist = split[0];
          title = split.slice(1).join(" - ").replace(/\(.*?\)|\[.*?\]/g, "").trim();
          displayArtist = artist;
        } else if (top.author && top.author.name) {
          artist = top.author.name.replace(/-\s*Topic$/i, "").trim();
          title = top.title.replace(/\(.*?\)|\[.*?\]/g, "").trim();
          displayArtist = artist;
        }
      }
    }

    if (artist && title) {
      const res = await axios.get(
        `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`,
        { timeout: 10000 }
      );
      if (res.data && res.data.lyrics) {
        foundLyrics = String(res.data.lyrics).trim();
      }
    }
  } catch {
    // Fall through to lyrics-finder package if installed
  }

  if (!foundLyrics) {
    try {
      const lyricsFinder = require("lyrics-finder");
      const resText = await lyricsFinder(artist || "", title || query);
      if (resText) foundLyrics = String(resText).trim();
    } catch {}
  }

  if (!foundLyrics) {
    return api.sendMessage(
      `❌ Lyrics not found for "${query}". Try format: lyrics Artist - Song Name`,
      event.threadID,
      event.messageID
    );
  }

  const trimmedLyrics = foundLyrics.length > 3200 ? `${foundLyrics.slice(0, 3200)}...` : foundLyrics;
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const imgPath = path.join(cacheDir, `lyrics_${Date.now()}.png`);

  try {
    const buf = await renderQuoteBoardCard({
      title: displayTitle.slice(0, 42),
      subtitle: `Artist: ${displayArtist}`,
      text: trimmedLyrics.split("\n").slice(0, 4).join(" / "),
      theme: "slate",
      footer: "Lyrics Finder • Al Mamun khan (@hunterking42)"
    });
    fs.writeFileSync(imgPath, buf);
    return api.sendMessage(
      {
        body: `❏ Title: ${displayTitle}\n❏ Artist: ${displayArtist}\n\n❏ Lyrics:\n${trimmedLyrics}`,
        attachment: fs.createReadStream(imgPath)
      },
      event.threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} },
      event.messageID
    );
  } catch {
    return api.sendMessage(
      `❏ Title: ${displayTitle}\n❏ Artist: ${displayArtist}\n\n❏ Lyrics:\n${trimmedLyrics}`,
      event.threadID,
      event.messageID
    );
  }
};
