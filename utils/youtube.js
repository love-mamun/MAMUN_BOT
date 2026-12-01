const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const axios = require("axios");
const ytSearch = require("yt-search");

const YOUTUBE_URL_RE = /^(?:https?:\/\/)?(?:m\.|www\.|music\.)?(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))(([\w-]{11}))(?:\S+)?$/i;
const MAX_MEDIA_BYTES = 24 * 1024 * 1024;

function extractVideoId(input = "") {
  const m = String(input || "").trim().match(YOUTUBE_URL_RE);
  return m ? m[1] : null;
}

function getStoreSafe() {
  try {
    const { getStore } = require("./store");
    return getStore();
  } catch {
    return null;
  }
}

function normalizeNetscapeCookies(rawInput) {
  const raw = String(rawInput || "").trim();
  if (!raw) {
    throw new Error("Cookie payload is empty.");
  }

  let text = raw;
  // Support base64-encoded cookie payloads
  if (!raw.startsWith("[") && !raw.startsWith("#") && !raw.includes("\t") && /^[A-Za-z0-9+/=_-]{24,}$/.test(raw)) {
    try {
      const decoded = Buffer.from(raw, "base64").toString("utf8").trim();
      if (decoded.startsWith("[") || decoded.includes("youtube.com") || decoded.includes("\t")) {
        text = decoded;
      }
    } catch {
      // Ignore invalid base64
    }
  }

  // Case 1: JSON array exported by browser cookie extensions
  if (text.startsWith("[")) {
    let arr;
    try {
      arr = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON cookie array.");
    }
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error("Cookie JSON array must contain at least one cookie entry.");
    }
    const lines = ["# Netscape HTTP Cookie File"];
    const jsonCookies = [];
    for (const c of arr) {
      if (!c || typeof c !== "object") continue;
      const name = String(c.name || c.key || "").trim();
      const value = String(c.value ?? "");
      if (!name) continue;
      const domain = String(c.domain || ".youtube.com").trim();
      const includeSub = domain.startsWith(".") ? "TRUE" : "FALSE";
      const cookiePath = String(c.path || "/").trim() || "/";
      const secure = c.secure === false ? "FALSE" : "TRUE";
      const exp = Number.isFinite(Number(c.expirationDate || c.expires))
        ? Math.max(0, Math.floor(Number(c.expirationDate || c.expires)))
        : Math.floor(Date.now() / 1000) + 86400 * 180;
      lines.push([domain, includeSub, cookiePath, secure, String(exp), name, value].join("\t"));
      jsonCookies.push({
        name,
        value,
        domain,
        path: cookiePath,
        secure: secure === "TRUE",
        httpOnly: Boolean(c.httpOnly),
        expirationDate: exp
      });
    }
    if (jsonCookies.length === 0) {
      throw new Error("No valid cookie entries found in JSON array.");
    }
    return {
      netscapeText: lines.join("\n"),
      count: jsonCookies.length,
      jsonCookies
    };
  }

  // Case 2: Standard Netscape cookies.txt
  const rawLines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const dataLines = rawLines.filter((l) => !l.startsWith("#"));
  const validTabLines = dataLines.filter((l) => l.split("\t").length >= 7);
  if (validTabLines.length === 0) {
    throw new Error("Provide a Netscape cookies.txt payload (7 tab-separated columns) or a browser cookie JSON array.");
  }

  const jsonCookies = validTabLines.map((line) => {
    const parts = line.split("\t");
    return {
      domain: parts[0],
      path: parts[2] || "/",
      secure: String(parts[3]).toUpperCase() === "TRUE",
      expirationDate: Number(parts[4] || 0),
      name: parts[5],
      value: parts.slice(6).join("\t")
    };
  });

  const headered = rawLines[0].startsWith("# Netscape")
    ? rawLines.join("\n")
    : ["# Netscape HTTP Cookie File", ...validTabLines].join("\n");

  return {
    netscapeText: headered,
    count: validTabLines.length,
    jsonCookies
  };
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
  if (fs.existsSync("/usr/local/bin/ffmpeg")) return "/usr/local/bin/ffmpeg";
  try {
    const ytdlpPkg = require("ytdlp-nodejs");
    const found = ytdlpPkg && ytdlpPkg.helpers && typeof ytdlpPkg.helpers.findFFmpegBinary === "function"
      ? ytdlpPkg.helpers.findFFmpegBinary()
      : null;
    if (found && fs.existsSync(found)) return found;
  } catch {}
  return null;
}

function resolveCookieConfig(overrideRaw = null) {
  let raw = overrideRaw;
  if (!raw || !String(raw).trim()) {
    raw = process.env.YOUTUBE_COOKIES;
  }
  if (!raw || !String(raw).trim()) {
    const store = getStoreSafe();
    if (store && typeof store.getYoutubeCookieText === "function") {
      raw = store.getYoutubeCookieText();
    }
  }
  if (!raw || !String(raw).trim()) {
    return { hasCookies: false, args: [], jsonCookies: [], cleanup: () => {} };
  }

  const trimmed = String(raw).trim();
  if (trimmed.length < 300 && !trimmed.includes("\n") && fs.existsSync(trimmed)) {
    try {
      const content = fs.readFileSync(trimmed, "utf8");
      const norm = normalizeNetscapeCookies(content);
      return {
        hasCookies: true,
        args: ["--cookies", trimmed],
        jsonCookies: norm.jsonCookies,
        cleanup: () => {}
      };
    } catch {
      return { hasCookies: true, args: ["--cookies", trimmed], jsonCookies: [], cleanup: () => {} };
    }
  }

  let normalized;
  try {
    normalized = normalizeNetscapeCookies(trimmed);
  } catch {
    return { hasCookies: false, args: [], jsonCookies: [], cleanup: () => {} };
  }

  const tmpFile = path.join(os.tmpdir(), `yt_cookies_${process.pid}_${Date.now()}.txt`);
  fs.writeFileSync(tmpFile, normalized.netscapeText, "utf8");
  return {
    hasCookies: true,
    args: ["--cookies", tmpFile],
    jsonCookies: normalized.jsonCookies,
    cleanup: () => {
      try { fs.unlinkSync(tmpFile); } catch {}
    }
  };
}

function runYtDlp(args, timeoutMs = 45000) {
  return ensureYtDlpBinary().then(
    (bin) =>
      new Promise((resolve, reject) => {
        execFile(bin, args, { timeout: timeoutMs, maxBuffer: 1024 * 1024 * 8 }, (err, stdout, stderr) => {
          if (err) {
            const msg = (stderr || err.message || "yt-dlp failed").trim();
            return reject(new Error(msg));
          }
          resolve(stdout);
        });
      })
  );
}

function buildYtDlpArgs({
  targetUrl,
  mode = "audio",
  clientProfile = null,
  outTemplate,
  cookieArgs = [],
  ffmpeg = null,
  preferTranscode = false
}) {
  const common = [
    "--no-playlist",
    "--no-warnings",
    "--geo-bypass",
    "--socket-timeout", "15",
    "--max-filesize", "24M"
  ];
  if (clientProfile) {
    common.push("--extractor-args", `youtube:player_client=${clientProfile}`);
  }
  if (Array.isArray(cookieArgs) && cookieArgs.length > 0) {
    common.push(...cookieArgs);
  }

  if (mode !== "video") {
    if (preferTranscode && ffmpeg) {
      return [
        ...common,
        "-f", "bestaudio[filesize<24M]/bestaudio",
        "-x",
        "--audio-format", "mp3",
        "--audio-quality", "5",
        "--ffmpeg-location", ffmpeg,
        "-o", outTemplate,
        targetUrl
      ];
    }
    // Native M4A/MP3 audio stream: plays natively in Messenger without requiring ffmpeg
    return [
      ...common,
      "-f", "bestaudio[ext=m4a][filesize<24M]/bestaudio[ext=m4a]/bestaudio[filesize<24M]/bestaudio",
      "-o", outTemplate,
      targetUrl
    ];
  }

  const videoArgs = [
    ...common,
    "-f", "best[ext=mp4][filesize<24M]/best[height<=480][ext=mp4][filesize<24M]/18/best[ext=mp4]/best[height<=480]/best"
  ];
  if (ffmpeg) {
    videoArgs.push("--merge-output-format", "mp4", "--ffmpeg-location", ffmpeg);
  }
  videoArgs.push("-o", outTemplate, targetUrl);
  return videoArgs;
}

function findOutputByPrefix(workDir, prefix) {
  if (!fs.existsSync(workDir)) return null;
  const files = fs.readdirSync(workDir)
    .filter((f) => f.startsWith(prefix) && !f.endsWith(".part") && !f.endsWith(".ytdl"))
    .map((f) => path.join(workDir, f))
    .filter((p) => {
      try {
        const st = fs.statSync(p);
        return st.isFile() && st.size >= 1024 && st.size <= MAX_MEDIA_BYTES;
      } catch {
        return false;
      }
    });
  return files[0] || null;
}

function cleanupPrefix(workDir, prefix) {
  if (!fs.existsSync(workDir)) return;
  for (const f of fs.readdirSync(workDir)) {
    if (f.startsWith(prefix)) {
      try { fs.unlinkSync(path.join(workDir, f)); } catch {}
    }
  }
}

async function tryYtdlCoreFallback({ url, mode, outPath, jsonCookies = [] }) {
  const ytdl = require("@distube/ytdl-core");
  const options = {};
  if (Array.isArray(jsonCookies) && jsonCookies.length > 0 && typeof ytdl.createAgent === "function") {
    options.agent = ytdl.createAgent(jsonCookies);
  }
  const info = await ytdl.getInfo(url, options);
  const formats = Array.isArray(info.formats) ? info.formats : [];

  const chosen = mode === "video"
    ? ytdl.chooseFormat(formats, {
        filter: (f) => f.hasVideo && f.hasAudio && f.container === "mp4",
        quality: "highest"
      })
    : ytdl.chooseFormat(
        formats.filter((f) => f.hasAudio && !f.hasVideo && (f.container === "mp4" || f.container === "m4a"))
          .concat(formats.filter((f) => f.hasAudio && !f.hasVideo)),
        { quality: "highestaudio" }
      );

  if (!chosen || !chosen.url) {
    throw new Error("No direct stream format available.");
  }

  const contentLen = Number(chosen.contentLength || 0);
  if (contentLen > MAX_MEDIA_BYTES) {
    throw new Error("Media exceeds Messenger 24 MB attachment limit.");
  }

  await new Promise((resolve, reject) => {
    let bytes = 0;
    const stream = ytdl.downloadFromInfo(info, { format: chosen, ...options });
    const writer = fs.createWriteStream(outPath);
    const abortOnBig = (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_MEDIA_BYTES) {
        stream.destroy(new Error("Media exceeded 24 MB Messenger limit."));
        writer.destroy();
      }
    };
    stream.on("data", abortOnBig);
    stream.on("error", (err) => {
      writer.destroy();
      reject(err);
    });
    writer.on("error", reject);
    writer.on("finish", resolve);
    stream.pipe(writer);
  });

  if (!fs.existsSync(outPath) || fs.statSync(outPath).size < 1024) {
    throw new Error("Fallback stream produced an empty file.");
  }
  return outPath;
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

  const stamp = `yt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const outTemplate = path.join(workDir, `${stamp}.%(ext)s`);
  const ffmpeg = getFfmpegPath();
  const cookieCfg = resolveCookieConfig();

  const profiles = cookieCfg.hasCookies
    ? [
        { client: "tv_embedded,web_safari", useCookies: true },
        { client: "web", useCookies: true },
        { client: "android,ios", useCookies: false },
        { client: "mweb", useCookies: false }
      ]
    : [
        { client: "android,ios", useCookies: false },
        { client: "tv_embedded", useCookies: false },
        { client: "mweb,web_safari", useCookies: false }
      ];

  let lastErr = null;
  try {
    // 1. Multi-client yt-dlp cascade (native M4A/MP4 first so missing ffmpeg never fails)
    for (const prof of profiles) {
      cleanupPrefix(workDir, stamp);
      try {
        const args = buildYtDlpArgs({
          targetUrl: meta.url,
          mode,
          clientProfile: prof.client,
          outTemplate,
          cookieArgs: prof.useCookies ? cookieCfg.args : [],
          ffmpeg,
          preferTranscode: false
        });
        await runYtDlp(args, 55000);
        const saved = findOutputByPrefix(workDir, stamp);
        if (saved) {
          return {
            ok: true,
            source: prof.useCookies ? "youtube-cookies" : `youtube-${prof.client.split(",")[0]}`,
            format: path.extname(saved).replace(".", "").toUpperCase() || (mode === "video" ? "MP4" : "M4A"),
            filePath: saved,
            meta
          };
        }
      } catch (err) {
        lastErr = err;
      }
    }

    // 2. Pure Node @distube/ytdl-core fallback
    cleanupPrefix(workDir, stamp);
    try {
      const nodeOut = path.join(workDir, `${stamp}.${mode === "video" ? "mp4" : "m4a"}`);
      await tryYtdlCoreFallback({
        url: meta.url,
        mode,
        outPath: nodeOut,
        jsonCookies: cookieCfg.jsonCookies
      });
      return {
        ok: true,
        source: "youtube-stream",
        format: mode === "video" ? "MP4" : "M4A",
        filePath: nodeOut,
        meta
      };
    } catch (nodeErr) {
      lastErr = lastErr || nodeErr;
      cleanupPrefix(workDir, stamp);
    }

    // 3. For audio requests, fall back to SoundCloud search via yt-dlp without requiring ffmpeg
    if (mode !== "video") {
      const cleanQuery = extractVideoId(queryOrUrl) ? meta.title : String(queryOrUrl || meta.title);
      try {
        const scArgs = buildYtDlpArgs({
          targetUrl: `scsearch1:${cleanQuery}`,
          mode: "audio",
          clientProfile: null,
          outTemplate,
          cookieArgs: [],
          ffmpeg,
          preferTranscode: Boolean(ffmpeg)
        });
        await runYtDlp(scArgs, 45000);
        const saved = findOutputByPrefix(workDir, stamp);
        if (saved) {
          return {
            ok: true,
            source: "soundcloud-fallback",
            format: path.extname(saved).replace(".", "").toUpperCase() || "MP3",
            filePath: saved,
            meta
          };
        }
      } catch {
        cleanupPrefix(workDir, stamp);
      }
    }

    // 4. Clean metadata + thumbnail fallback
    const thumbPath = path.join(workDir, `thumb_${stamp}.jpg`);
    const savedThumb = await downloadThumbnail(meta.thumbnail, thumbPath);
    return {
      ok: false,
      reason: lastErr ? lastErr.message : "YouTube stream extraction blocked on host.",
      thumbnailPath: savedThumb,
      meta
    };
  } finally {
    cookieCfg.cleanup();
  }
}

async function testYoutubeDownload({ url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ", rawCookie = null } = {}) {
  let cookieCount = 0;
  let norm = null;
  if (rawCookie && String(rawCookie).trim()) {
    norm = normalizeNetscapeCookies(rawCookie);
    cookieCount = norm.count;
  }

  const cookieCfg = resolveCookieConfig(rawCookie);
  try {
    const profile = cookieCfg.hasCookies ? "tv_embedded,web_safari" : "android,ios";
    const args = [
      "--dump-single-json",
      "--skip-download",
      "--no-playlist",
      "--no-warnings",
      "--extractor-args", `youtube:player_client=${profile}`,
      ...(cookieCfg.hasCookies ? cookieCfg.args : []),
      url
    ];
    try {
      const stdout = await runYtDlp(args, 25000);
      const info = JSON.parse(stdout);
      return {
        ok: true,
        valid: true,
        cookieCount,
        engine: `yt-dlp (${profile})`,
        title: info.title || "Verified Stream",
        formatCount: Array.isArray(info.formats) ? info.formats.length : 0
      };
    } catch (ytErr) {
      try {
        const ytdl = require("@distube/ytdl-core");
        const options = cookieCfg.jsonCookies.length && typeof ytdl.createAgent === "function"
          ? { agent: ytdl.createAgent(cookieCfg.jsonCookies) }
          : {};
        const info = await ytdl.getBasicInfo(url, options);
        return {
          ok: true,
          valid: true,
          cookieCount,
          engine: "ytdl-core",
          title: info.videoDetails?.title || "Verified Stream",
          formatCount: Array.isArray(info.formats) ? info.formats.length : 0
        };
      } catch {
        return {
          ok: true,
          valid: false,
          cookieCount,
          engine: `yt-dlp (${profile})`,
          message: ytErr.message
        };
      }
    }
  } finally {
    cookieCfg.cleanup();
  }
}

module.exports = {
  YOUTUBE_URL_RE,
  MAX_MEDIA_BYTES,
  extractVideoId,
  normalizeNetscapeCookies,
  buildYtDlpArgs,
  getFfmpegPath,
  searchYouTube,
  getVideoMeta,
  downloadThumbnail,
  downloadMedia,
  testYoutubeDownload
};
