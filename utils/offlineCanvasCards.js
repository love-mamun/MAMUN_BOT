const { createCanvas, loadImage } = require("canvas");
const {
  wrapCanvasText,
  fetchAvatarSafe,
  renderQuoteBoardCard,
  renderTwoAvatarMemeCard
} = require("./canvasTemplates");

async function loadAv(uid, name, size = 220) {
  const buf = await fetchAvatarSafe(uid, name || "U", size);
  return loadImage(buf);
}

async function renderIdCardPng({ uid, name = "Member", role = "Verified Member", level = 1 }) {
  const canvas = createCanvas(900, 520);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 900, 520);

  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.roundRect(30, 30, 840, 460, 20);
  ctx.fill();
  ctx.fillStyle = "#0284c7";
  ctx.fillRect(30, 30, 840, 82);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px Sans";
  ctx.fillText("MAMUN_BOT OFFICIAL MEMBER ID", 58, 82);

  const av = await loadAv(uid, name, 240);
  ctx.drawImage(av, 62, 150, 210, 210);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 36px Sans";
  ctx.fillText(String(name).slice(0, 22), 310, 198);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 22px Sans";
  ctx.fillText(`Role: ${String(role).slice(0, 28)}`, 310, 246);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "20px Monospace";
  ctx.fillText(`UID   : ${String(uid || "000000")}`, 310, 296);
  ctx.fillText(`LEVEL : ${level}`, 310, 334);
  ctx.fillText(`STATUS: ACTIVE`, 310, 372);

  ctx.fillStyle = "#64748b";
  ctx.font = "16px Sans";
  ctx.fillText("Issued by Al Mamun khan (@hunterking42)", 58, 456);
  return canvas.toBuffer("image/png");
}

async function renderWantedPosterPng({ uid, name = "Friend", bounty = "10,000 COINS", reason = "TOO AWESOME" }) {
  const canvas = createCanvas(700, 880);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f5e6c8";
  ctx.fillRect(0, 0, 700, 880);
  ctx.strokeStyle = "#5c3d2e";
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 652, 832);

  ctx.fillStyle = "#3e2723";
  ctx.font = "bold 74px Serif";
  ctx.textAlign = "center";
  ctx.fillText("WANTED", 350, 120);

  ctx.font = "bold 24px Sans";
  ctx.fillText(String(reason).slice(0, 34).toUpperCase(), 350, 165);

  const av = await loadAv(uid, name, 360);
  ctx.drawImage(av, 175, 200, 350, 350);

  ctx.fillStyle = "#3e2723";
  ctx.font = "bold 40px Sans";
  ctx.fillText(String(name).slice(0, 22), 350, 620);

  ctx.font = "bold 36px Serif";
  ctx.fillText(`REWARD: ${bounty}`, 350, 695);

  ctx.fillStyle = "#795548";
  ctx.font = "18px Sans";
  ctx.fillText("MAMUN_BOT Sheriff Office · @hunterking42", 350, 815);
  return canvas.toBuffer("image/png");
}

async function renderCertificatePng({ uid, name = "Achiever", award = "Certificate of Excellence", reason = "Outstanding Community Contribution" }) {
  const canvas = createCanvas(960, 620);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(0, 0, 960, 620);
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 912, 572);
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 880, 540);

  ctx.textAlign = "center";
  ctx.fillStyle = "#b45309";
  ctx.font = "bold 20px Sans";
  ctx.fillText("OFFICIAL RECOGNITION", 480, 92);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 42px Serif";
  ctx.fillText(String(award).slice(0, 34), 480, 150);

  const av = await loadAv(uid, name, 140);
  ctx.drawImage(av, 415, 175, 130, 130);

  ctx.fillStyle = "#0284c7";
  ctx.font = "bold 44px Sans";
  ctx.fillText(String(name).slice(0, 26), 480, 365);

  ctx.fillStyle = "#334155";
  ctx.font = "24px Sans";
  const lines = wrapCanvasText(ctx, reason, 740);
  lines.slice(0, 2).forEach((line, idx) => ctx.fillText(line, 480, 420 + idx * 34));

  ctx.fillStyle = "#64748b";
  ctx.font = "18px Sans";
  ctx.fillText("Signed: Al Mamun khan (@hunterking42) · MAMUN_BOT", 480, 535);
  return canvas.toBuffer("image/png");
}

async function renderBreakingNewsPng({ uid, headline = "Bot System Upgraded!", author = "MAMUN_BOT" }) {
  const canvas = createCanvas(960, 540);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 960, 540);

  const av = await loadAv(uid, author, 320);
  ctx.drawImage(av, 60, 68, 280, 280);

  ctx.fillStyle = "#dc2626";
  ctx.fillRect(0, 382, 960, 118);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(42, 350, 250, 40);
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 22px Sans";
  ctx.fillText("BREAKING NEWS", 62, 378);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px Sans";
  const lines = wrapCanvasText(ctx, headline, 860);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, 42, 434 + i * 42));

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 26px Sans";
  ctx.fillText(`Reporter: ${String(author).slice(0, 26)}`, 380, 145);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "20px Sans";
  ctx.fillText("LIVE BROADCAST · MAMUN_BOT NEWS NETWORK", 380, 195);
  return canvas.toBuffer("image/png");
}

async function renderPolaroidPng({ uid, caption = "Best Memories!", name = "Friend" }) {
  const canvas = createCanvas(640, 760);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(0, 0, 640, 760);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(40, 40, 560, 680);

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(72, 72, 496, 496);
  const av = await loadAv(uid, name, 496);
  ctx.drawImage(av, 72, 72, 496, 496);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 30px Sans";
  ctx.textAlign = "center";
  ctx.fillText(String(caption).slice(0, 32), 320, 636);
  ctx.fillStyle = "#64748b";
  ctx.font = "18px Sans";
  ctx.fillText(`Captured with MAMUN_BOT · ${String(name).slice(0, 20)}`, 320, 684);
  return canvas.toBuffer("image/png");
}

async function renderNowPlayingPng({ uid, song = "Midnight Nasheed", artist = "Al Mamun khan" }) {
  const canvas = createCanvas(900, 420);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, 900, 420);
  ctx.fillStyle = "#1f2937";
  ctx.beginPath();
  ctx.roundRect(28, 28, 844, 364, 20);
  ctx.fill();

  const av = await loadAv(uid, artist, 240);
  ctx.drawImage(av, 64, 90, 240, 240);

  ctx.fillStyle = "#22c55e";
  ctx.font = "bold 18px Sans";
  ctx.fillText("NOW PLAYING", 344, 118);

  ctx.fillStyle = "#f9fafb";
  ctx.font = "bold 36px Sans";
  ctx.fillText(String(song).slice(0, 24), 344, 174);

  ctx.fillStyle = "#9ca3af";
  ctx.font = "24px Sans";
  ctx.fillText(String(artist).slice(0, 28), 344, 218);

  ctx.fillStyle = "#374151";
  ctx.fillRect(344, 274, 480, 10);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(344, 274, 300, 10);

  ctx.fillStyle = "#9ca3af";
  ctx.font = "16px Monospace";
  ctx.fillText("02:14", 344, 314);
  ctx.fillText("03:45", 772, 314);
  return canvas.toBuffer("image/png");
}

async function renderTerminalCardPng({ code = "console.log('MAMUN_BOT Ready!');", title = "bash — node" }) {
  const canvas = createCanvas(920, 480);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0b1120";
  ctx.fillRect(0, 0, 920, 480);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, 920, 52);

  [["#ef4444", 34], ["#f59e0b", 60], ["#22c55e", 86]].forEach(([color, cx]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, 26, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px Monospace";
  ctx.fillText(String(title).slice(0, 44), 120, 32);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "24px Monospace";
  const lines = wrapCanvasText(ctx, code, 820);
  let y = 114;
  for (const line of lines.slice(0, 8)) {
    ctx.fillText(`$ ${line}`, 42, y);
    y += 40;
  }
  ctx.fillStyle = "#64748b";
  ctx.font = "15px Sans";
  ctx.fillText("MAMUN_BOT Developer Terminal Card", 42, 446);
  return canvas.toBuffer("image/png");
}

async function renderAvatarFramePng({ uid, name = "Member", theme = "royal", caption = "" }) {
  const palettes = {
    royal: ["#0f172a", "#38bdf8", "VERIFIED MEMBER"],
    eid: ["#064e3b", "#fbbf24", "EID MUBARAK"],
    bday: ["#3b0764", "#f472b6", "HAPPY BIRTHDAY"],
    retro: ["#111827", "#22c55e", "PLAYER 1 READY"]
  };
  const [bg, ring, defaultLabel] = palettes[theme] || palettes.royal;
  const canvas = createCanvas(720, 720);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 720);

  ctx.strokeStyle = ring;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(360, 320, 215, 0, Math.PI * 2);
  ctx.stroke();

  const av = await loadAv(uid, name, 400);
  ctx.drawImage(av, 160, 120, 400, 400);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px Sans";
  ctx.textAlign = "center";
  ctx.fillText(String(caption || defaultLabel).slice(0, 28), 360, 610);

  ctx.fillStyle = ring;
  ctx.font = "22px Sans";
  ctx.fillText(String(name).slice(0, 28), 360, 656);
  return canvas.toBuffer("image/png");
}

async function renderPollCardPng({ question = "Best Feature?", options = [] }) {
  const items = options.length ? options.slice(0, 5) : [
    { label: "Offline Commands", count: 65 },
    { label: "YouTube Media", count: 35 }
  ];
  const maxVal = Math.max(1, ...items.map((x) => Number(x.count || 0)));
  const canvas = createCanvas(920, 520);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 920, 520);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 18px Sans";
  ctx.fillText("LIVE POLL SUMMARY", 52, 58);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 34px Sans";
  ctx.fillText(String(question).slice(0, 44), 52, 108);

  let y = 175;
  items.forEach((item) => {
    const val = Math.max(0, Number(item.count || 0));
    const barW = Math.max(24, Math.round((val / maxVal) * 620));
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "22px Sans";
    ctx.fillText(`${String(item.label).slice(0, 26)} (${val})`, 52, y);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(52, y + 12, 620, 22);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(52, y + 12, barW, 22);
    y += 64;
  });

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px Sans";
  ctx.fillText("MAMUN_BOT Graphic Poll · @hunterking42", 52, 488);
  return canvas.toBuffer("image/png");
}

async function renderBannerNameplatePng({ uid, name = "Al Mamun khan", subtitle = "MAMUN_BOT VIP" }) {
  return renderQuoteBoardCard({
    title: name,
    subtitle,
    text: "Official Custom Nameplate Banner",
    theme: "gold",
    uid
  });
}

async function renderPairScoreCardPng({ uid1, uid2, name1, name2, title, subtitle, badge = "✨" }) {
  return renderTwoAvatarMemeCard({
    title,
    subtitle,
    uid1,
    uid2,
    label1: name1,
    label2: name2,
    accent: "#38bdf8",
    badge
  });
}

module.exports = {
  renderIdCardPng,
  renderWantedPosterPng,
  renderCertificatePng,
  renderBreakingNewsPng,
  renderPolaroidPng,
  renderNowPlayingPng,
  renderTerminalCardPng,
  renderAvatarFramePng,
  renderPollCardPng,
  renderBannerNameplatePng,
  renderPairScoreCardPng,
  renderQuoteBoardCard
};
