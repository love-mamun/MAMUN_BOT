const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");
const Jimp = require("jimp");

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

async function fetchImageBuffer(url) {
  const res = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: 8000,
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    }
  });
  return Buffer.from(res.data);
}

async function renderFallbackCard({
  width = 860,
  height = 480,
  bg = "#ffffff",
  headerBg = "#0f172a",
  accent = "#0284c7",
  title = "MAMUN_BOT",
  subtitle = "",
  body = "",
  textColor = "#0f172a",
  avatarUrl = null,
  footer = "Al Mamun khan (@hunterking42)"
}) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Header strip
  ctx.fillStyle = headerBg;
  ctx.fillRect(0, 0, width, 84);

  // Accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 84, width, 4);

  let textStartX = 36;
  if (avatarUrl) {
    try {
      const buf = await fetchImageBuffer(avatarUrl);
      const jImg = await Jimp.read(buf);
      jImg.circle();
      const cBuf = await jImg.getBufferAsync(Jimp.MIME_PNG);
      const img = await loadImage(cBuf);
      ctx.drawImage(img, 28, 14, 56, 56);
      textStartX = 98;
    } catch {
      // Ignore avatar fetch failure
    }
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px Sans";
  ctx.fillText(String(title), textStartX, 46);
  if (subtitle) {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "16px Sans";
    ctx.fillText(String(subtitle), textStartX, 70);
  }

  // Body card frame
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 114, width - 56, height - 180);

  ctx.fillStyle = textColor;
  ctx.font = "28px Sans";
  const lines = wrapCanvasText(ctx, body, width - 104);
  let y = 172;
  for (const line of lines.slice(0, 7)) {
    ctx.fillText(line, 52, y);
    y += 40;
  }

  ctx.fillStyle = "#64748b";
  ctx.font = "16px Sans";
  ctx.fillText(footer, 28, height - 26);

  return canvas.toBuffer("image/png");
}

async function renderGoogleBarCard(text) {
  const canvas = createCanvas(900, 360);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 900, 360);

  // Google multi-color wordmark
  const letters = [
    ["G", "#4285F4"],
    ["o", "#EA4335"],
    ["o", "#FBBC05"],
    ["g", "#4285F4"],
    ["l", "#34A853"],
    ["e", "#EA4335"]
  ];
  ctx.font = "bold 62px Sans";
  let x = 335;
  for (const [ch, color] of letters) {
    ctx.fillStyle = color;
    ctx.fillText(ch, x, 128);
    x += ctx.measureText(ch).width + 2;
  }

  // Search box
  ctx.strokeStyle = "#dfe1e5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(110, 175, 680, 68, 34);
  ctx.stroke();

  ctx.fillStyle = "#1f2937";
  ctx.font = "26px Sans";
  const lines = wrapCanvasText(ctx, text, 610);
  ctx.fillText(lines[0].slice(0, 56), 146, 218);

  // Buttons
  ctx.fillStyle = "#f8f9fa";
  ctx.fillRect(280, 272, 160, 40);
  ctx.fillRect(460, 272, 170, 40);
  ctx.fillStyle = "#3c4043";
  ctx.font = "16px Sans";
  ctx.fillText("Google Search", 306, 298);
  ctx.fillText("I'm Feeling Lucky", 482, 298);

  return canvas.toBuffer("image/png");
}

async function renderWeatherEffectCard({ title, text, theme = "rain" }) {
  const canvas = createCanvas(900, 420);
  const ctx = canvas.getContext("2d");
  const isSnow = theme === "snow";
  ctx.fillStyle = isSnow ? "#0f172a" : "#082f49";
  ctx.fillRect(0, 0, 900, 420);

  ctx.strokeStyle = isSnow ? "rgba(226,232,240,0.45)" : "rgba(56,189,248,0.45)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 65; i++) {
    const px = (i * 73) % 900;
    const py = (i * 59) % 420;
    if (isSnow) {
      ctx.beginPath();
      ctx.arc(px, py, (i % 4) + 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 8, py + 22);
      ctx.stroke();
    }
  }

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 20px Sans";
  ctx.fillText(String(title || "MAMUN_BOT").toUpperCase(), 48, 64);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 46px Sans";
  const lines = wrapCanvasText(ctx, text, 800);
  let y = 175;
  for (const line of lines.slice(0, 4)) {
    ctx.fillText(line, 48, y);
    y += 58;
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px Sans";
  ctx.fillText("Al Mamun khan (@hunterking42)", 48, 384);
  return canvas.toBuffer("image/png");
}

async function enhanceImageLocal(photoUrl, outPath) {
  const buf = await fetchImageBuffer(photoUrl);
  const img = await Jimp.read(buf);
  const targetW = Math.min(2048, Math.max(img.bitmap.width * 2, 1024));
  img
    .resize(targetW, Jimp.AUTO, Jimp.RESIZE_BICUBIC)
    .contrast(0.08)
    .normalize();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await img.writeAsync(outPath);
  return { outPath, width: img.bitmap.width, height: img.bitmap.height };
}

function getBrandBannerPath() {
  const p = path.join(process.cwd(), "public", "assets", "bot-banner.jpg");
  return fs.existsSync(p) ? p : null;
}

function getOwnerAvatarPath() {
  const p = path.join(process.cwd(), "public", "assets", "owner-avatar.jpg");
  return fs.existsSync(p) ? p : null;
}

async function loadImageSafe(source, fallbackLocalPath = null) {
  if (source && typeof source === "string") {
    try {
      if (!/^https?:\/\//i.test(source)) {
        if (fs.existsSync(source)) return await loadImage(source);
      } else {
        const buf = await fetchImageBuffer(source);
        return await loadImage(buf);
      }
    } catch {
      // Fall through to fallback
    }
  }
  if (fallbackLocalPath && fs.existsSync(fallbackLocalPath)) {
    try {
      return await loadImage(fallbackLocalPath);
    } catch {}
  }
  return null;
}

function createMonogramAvatarBuffer(label = "U", size = 256, bg = "#0284c7") {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.round(size * 0.42)}px Sans`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const initials = String(label || "U").trim().slice(0, 2).toUpperCase() || "U";
  ctx.fillText(initials, size / 2, size / 2 + 2);
  return canvas.toBuffer("image/png");
}

async function fetchAvatarSafe(uid, label = "U", size = 256) {
  const cleanUid = String(uid || "").trim();
  if (cleanUid) {
    const graphUrl = `https://graph.facebook.com/${encodeURIComponent(cleanUid)}/picture?width=${size}&height=${size}&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    try {
      const buf = await fetchImageBuffer(graphUrl);
      const jImg = await Jimp.read(buf);
      jImg.resize(size, size).circle();
      return await jImg.getBufferAsync(Jimp.MIME_PNG);
    } catch {
      // Fall back to clean monogram circle
    }
  }
  return createMonogramAvatarBuffer(label, size);
}

async function renderQuoteBoardCard({
  title = "MAMUN_BOT",
  subtitle = "",
  text = "",
  theme = "slate",
  uid = null,
  footer = "Al Mamun khan (@hunterking42)"
}) {
  const palettes = {
    slate: { bg: "#0f172a", card: "#1e293b", accent: "#38bdf8", text: "#f8fafc", sub: "#94a3b8" },
    white: { bg: "#f1f5f9", card: "#ffffff", accent: "#0284c7", text: "#0f172a", sub: "#475569" },
    board: { bg: "#064e3b", card: "#065f46", accent: "#fbbf24", text: "#ecfdf5", sub: "#a7f3d0" },
    gold: { bg: "#1c1917", card: "#292524", accent: "#f59e0b", text: "#fafaf9", sub: "#d6d3d1" }
  };
  const pal = palettes[theme] || palettes.slate;
  const width = 920;
  const height = 520;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = pal.card;
  ctx.beginPath();
  ctx.roundRect(36, 36, width - 72, height - 72, 18);
  ctx.fill();

  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(36, 36, width - 72, height - 72, 18);
  ctx.stroke();

  let titleX = 72;
  if (uid) {
    try {
      const avBuf = await fetchAvatarSafe(uid, title, 160);
      const avImg = await loadImage(avBuf);
      ctx.drawImage(avImg, 68, 66, 76, 76);
      titleX = 162;
    } catch {}
  }

  ctx.fillStyle = pal.text;
  ctx.font = "bold 28px Sans";
  ctx.fillText(String(title || "MAMUN_BOT"), titleX, 102);
  if (subtitle) {
    ctx.fillStyle = pal.sub;
    ctx.font = "18px Sans";
    ctx.fillText(String(subtitle), titleX, 132);
  }

  ctx.fillStyle = pal.accent;
  ctx.fillRect(68, 162, width - 136, 3);

  ctx.fillStyle = pal.text;
  ctx.font = "30px Sans";
  const lines = wrapCanvasText(ctx, text || " ", width - 150);
  let y = 222;
  for (const line of lines.slice(0, 5)) {
    ctx.fillText(line, 72, y);
    y += 46;
  }

  ctx.fillStyle = pal.sub;
  ctx.font = "17px Sans";
  ctx.fillText(footer, 72, height - 58);

  return canvas.toBuffer("image/png");
}

async function renderTwoAvatarMemeCard({
  title = "MAMUN_BOT",
  subtitle = "",
  uid1,
  uid2,
  label1 = "User 1",
  label2 = "User 2",
  accent = "#0ea5e9",
  badge = "×",
  footer = "Al Mamun khan (@hunterking42)"
}) {
  const width = 900;
  const height = 480;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.roundRect(32, 32, width - 64, height - 64, 18);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.fillRect(32, 32, width - 64, 8);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 30px Sans";
  ctx.textAlign = "center";
  ctx.fillText(String(title), width / 2, 92);

  if (subtitle) {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "20px Sans";
    ctx.fillText(String(subtitle), width / 2, 126);
  }

  const av1Buf = await fetchAvatarSafe(uid1, label1, 220);
  const av2Buf = await fetchAvatarSafe(uid2, label2, 220);
  const [img1, img2] = await Promise.all([loadImage(av1Buf), loadImage(av2Buf)]);

  ctx.drawImage(img1, 130, 165, 190, 190);
  ctx.drawImage(img2, width - 320, 165, 190, 190);

  ctx.fillStyle = accent;
  ctx.font = "bold 54px Sans";
  ctx.fillText(String(badge), width / 2, 275);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = "bold 20px Sans";
  ctx.fillText(String(label1).slice(0, 22), 225, 388);
  ctx.fillText(String(label2).slice(0, 22), width - 225, 388);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px Sans";
  ctx.fillText(footer, width / 2, height - 48);

  return canvas.toBuffer("image/png");
}

async function renderComparisonMemeCard({
  title = "Comparison",
  topLabel = "Nope ❌",
  bottomLabel = "Yes ✅",
  topText = "",
  bottomText = "",
  footer = "Al Mamun khan (@hunterking42)"
}) {
  const width = 880;
  const height = 520;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, width, height);

  // Top panel
  ctx.fillStyle = "#451a24";
  ctx.beginPath();
  ctx.roundRect(28, 28, width - 56, 200, 16);
  ctx.fill();
  ctx.fillStyle = "#fda4af";
  ctx.font = "bold 22px Sans";
  ctx.fillText(topLabel, 54, 70);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "28px Sans";
  const topLines = wrapCanvasText(ctx, topText || "...", width - 120);
  topLines.slice(0, 3).forEach((l, i) => ctx.fillText(l, 54, 118 + i * 38));

  // Bottom panel
  ctx.fillStyle = "#064e3b";
  ctx.beginPath();
  ctx.roundRect(28, 250, width - 56, 200, 16);
  ctx.fill();
  ctx.fillStyle = "#6ee7b7";
  ctx.font = "bold 22px Sans";
  ctx.fillText(bottomLabel, 54, 292);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "28px Sans";
  const botLines = wrapCanvasText(ctx, bottomText || "...", width - 120);
  botLines.slice(0, 3).forEach((l, i) => ctx.fillText(l, 54, 340 + i * 38));

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px Sans";
  ctx.fillText(`${title} · ${footer}`, 28, height - 26);

  return canvas.toBuffer("image/png");
}

async function renderPairTemplateCard({
  cacheFile,
  templateUrl,
  resizeTo = null,
  pos1,
  pos2,
  uid1,
  uid2,
  name1 = "User 1",
  name2 = "User 2",
  title = "MAMUN_BOT",
  subtitle = "",
  accent = "#0ea5e9",
  badge = "❤️"
}) {
  const [av1Buf, av2Buf] = await Promise.all([
    fetchAvatarSafe(uid1, name1, 512),
    fetchAvatarSafe(uid2, name2, 512)
  ]);

  let tplBuf = null;
  if (cacheFile && fs.existsSync(cacheFile)) {
    try { tplBuf = fs.readFileSync(cacheFile); } catch {}
  }
  if (!tplBuf && templateUrl) {
    try {
      tplBuf = await fetchImageBuffer(templateUrl);
      if (cacheFile) {
        fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
        fs.writeFileSync(cacheFile, tplBuf);
      }
    } catch {}
  }

  if (tplBuf) {
    try {
      const bg = await Jimp.read(tplBuf);
      if (resizeTo && resizeTo[0] && resizeTo[1]) {
        bg.resize(resizeTo[0], resizeTo[1]);
      }
      const c1 = await Jimp.read(av1Buf);
      const c2 = await Jimp.read(av2Buf);
      c1.resize(pos1.w, pos1.h).circle();
      c2.resize(pos2.w, pos2.h).circle();
      bg.composite(c1, pos1.x, pos1.y).composite(c2, pos2.x, pos2.y);
      return await bg.getBufferAsync(Jimp.MIME_PNG);
    } catch {}
  }

  return await renderTwoAvatarMemeCard({
    title,
    subtitle,
    uid1,
    uid2,
    label1: name1,
    label2: name2,
    accent,
    badge
  });
}

module.exports = {
  wrapCanvasText,
  fetchImageBuffer,
  loadImageSafe,
  fetchAvatarSafe,
  createMonogramAvatarBuffer,
  renderFallbackCard,
  renderGoogleBarCard,
  renderWeatherEffectCard,
  renderQuoteBoardCard,
  renderTwoAvatarMemeCard,
  renderComparisonMemeCard,
  renderPairTemplateCard,
  enhanceImageLocal,
  getBrandBannerPath,
  getOwnerAvatarPath
};
