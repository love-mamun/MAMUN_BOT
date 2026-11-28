const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const axios = require("axios");
const ytSearch = require("yt-search");

const YOUTUBE_URL_RE = /^(?:https?:\/\/)?(?:m\.|www\.|music\.)?(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))(([\w-]{11}))(?:\S+)?$/i;

function extractVideoId(input = "") {
  const m = String(input || "").trim().match(YOUTUBE_URL_RE);
  return m ? m[1] : null;
}

async function ensureYtDlpBinary() {
  const pkgBin = path.join(
    process.cwd(),
    "node_modules",
    "ytdlp-nodejs",
    "bin",
    process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp_linux"
  );
  if (fs.existsSync(pkgBin)) return pkgBin;
  try {
    const ytdlpPkg = require("ytdlp-nodejs");
    if (ytdlpPkg && ytdlpPkg.helpers && typeof ytdlpPkg.helpers.downloadYtDlp === "function") {
      await ytdlpPkg.helpers.downloadYtDlp();
    }
  } catch {
    // Fall back to system yt-dlp in PATH
  }
  return fs.existsSync(pkgBin)
    ? pkgBin
    : process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp";
}

function getFfmpegPath() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  if (fs.existsSync("/usr/bin/ffmpeg")) return "/usr/bin/ffmpeg";
  try {
    const ytdlpPkg = require("ytdlp-nodejs");
    const found = ytdlpPkg && ytdlpPkg.helpers && typeof ytdlpPkg.helpers.findFFmpegBinary === "function"
      ? ytdlpPkg.helpers.findFFmpegBinary()
      : null;
    if (found && fs.existsSync(found)) return found;
  } catch {}
  return "ffmpeg";
}

function resolveCookieArgs() {
  const raw = process.env.YOUTUBE_COOKIES;
  if (!raw || !raw.trim()) return { args: [], cleanup: () => {} };
  const trimmed = raw.trim();
  if (fs.existsSync(trimmed)) {
    return { args: ["--cookies", trimmed], cleanup: () => {} };
  }
  const tmpFile = path.join(os.tmpdir(), `yt_cookies_${process.pid}_${Date.now()}.txt`);
  fs.writeFileSync(tmpFile, trimmed, "utf8");
  return {
    args: ["--cookies", tmpFile],
    cleanup: () => {
      try { fs.unlinkSync(tmpFile); } catch {}
    }
  };
}

async function runYtDlp(args, timeoutMs = 45000) {
  const bin = await ensureYtDlpBinary();
  return new Promise((resolve, reject) => {
    execFile(bin, args, { timeout: timeoutMs, maxBuffer: 1024 * 1024 * 8 }, (err, stdout, stderr) => {
      if (err) {
        const msg = (stderr || err.message || "yt-dlp failed").trim();
        return reject(new Error(msg));
      }
      resolve(stdout);
    });
  });
}

async function searchYouTube(query, limit = 6) {
  const clean = String(query || "").trim();
  if (!clean) return [];
  const res = await ytSearch(clean);
  const videos = Array.isArray(res && res.videos) ? res.videos : [];
  return videos.slice(0, limit).map((v) => ({
    videoId: v.videoId,
    title: v.title || "Untitled Video",
    url: v.url || `https://www.youtube.com/watch?v=${v.videoId}`,
    timestamp: v.timestamp || "0:00",
    seconds: Number(v.seconds || 0),
    views: v.views || 0,
    author: (v.author && v.author.name) || "YouTube",
    thumbnail: v.thumbnail || v.image || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`
  }));
}

async function getVideoMeta(queryOrUrl) {
  const videoId = extractVideoId(queryOrUrl);
  if (videoId) {
    try {
      const v = await ytSearch({ videoId });
      if (v && v.title) {
        return {
          videoId: v.videoId || videoId,
          title: v.title,
          url: v.url || `https://www.youtube.com/watch?v=${videoId}`,
          timestamp: v.timestamp || "0:00",
          seconds: Number(v.seconds || 0),
          views: v.views || 0,
          author: (v.author && v.author.name) || "YouTube",
          thumbnail: v.thumbnail || v.image || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
        };
      }
    } catch {}
    return {
      videoId,
      title: `YouTube Video (${videoId})`,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      timestamp: "",
      seconds: 0,
      views: 0,
      author: "YouTube",
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
    };
  }
  const results = await searchYouTube(queryOrUrl, 1);
  return results[0] || null;
}

async function downloadThumbnail(thumbnailUrl, destPath) {
  if (!thumbnailUrl) return null;
  try {
    const res = await axios.get(thumbnailUrl, { responseType: "arraybuffer", timeout: 10000 });
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, Buffer.from(res.data));
    return destPath;
  } catch {
    return null;
  }
}

async function downloadMedia({ queryOrUrl, mode = "audio", outDir }) {
  const meta = await getVideoMeta(queryOrUrl);
  if (!meta) {
    throw new Error("No matching YouTube video found.");
  }

  const workDir = outDir || path.join(os.tmpdir(), "mamun_yt_cache");
  fs.mkdirSync(workDir, { recursive: true });

  const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const ext = mode === "video" ? "mp4" : "mp3";
  const filePath = path.join(workDir, `yt_${stamp}.${ext}`);
  const ffmpeg = getFfmpegPath();
  const cookieCfg = resolveCookieArgs();

  const tryTarget = async (targetUrl, isAudio) => {
    const args = isAudio
      ? [
          "-x",
          "--audio-format", "mp3",
          "--audio-quality", "5",
          "--ffmpeg-location", ffmpeg,
          "--no-playlist",
          "--max-filesize", "24M",
          ...cookieCfg.args,
          "-o", filePath,
          targetUrl
        ]
      : [
          "-f", "best[ext=mp4][filesize<24M]/best[height<=480][ext=mp4]/best[height<=360]",
          "--merge-output-format", "mp4",
          "--ffmpeg-location", ffmpeg,
          "--no-playlist",
          "--max-filesize", "24M",
          ...cookieCfg.args,
          "-o", filePath,
          targetUrl
        ];
    await runYtDlp(args, 55000);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).size < 1024) {
      throw new Error("Downloaded media file was empty or exceeded Messenger size limit.");
    }
    return filePath;
  };

  try {
    // 1. Direct YouTube download via yt-dlp
    try {
      await tryTarget(meta.url, mode !== "video");
      return {
        ok: true,
        source: "youtube",
        filePath,
        meta
      };
    } catch (ytErr) {
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch {}
      }
      // 2. For audio requests, fall back seamlessly to SoundCloud via yt-dlp scsearch1
      if (mode !== "video") {
        const cleanQuery = extractVideoId(queryOrUrl) ? meta.title : String(queryOrUrl || meta.title);
        try {
          await tryTarget(`scsearch1:${cleanQuery}`, true);
          return {
            ok: true,
            source: "soundcloud-fallback",
            filePath,
            meta
          };
        } catch {
          if (fs.existsSync(filePath)) {
            try { fs.unlinkSync(filePath); } catch {}
          }
        }
      }
      // 3. Return rich metadata + thumbnail so command never crashes
      const thumbPath = path.join(workDir, `thumb_${stamp}.jpg`);
      const savedThumb = await downloadThumbnail(meta.thumbnail, thumbPath);
      return {
        ok: false,
        reason: ytErr.message,
        thumbnailPath: savedThumb,
        meta
      };
    }
  } finally {
    cookieCfg.cleanup();
  }
}

module.exports = {
  YOUTUBE_URL_RE,
  extractVideoId,
  searchYouTube,
  getVideoMeta,
  downloadThumbnail,
  downloadMedia
};
