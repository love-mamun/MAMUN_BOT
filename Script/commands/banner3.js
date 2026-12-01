const fs = require("fs");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText } = require("../../utils/canvasTemplates");

const PRESETS = [
  { id: 1, name: "Gojo Satoru", color: "#0284c7" },
  { id: 2, name: "Naruto Uzumaki", color: "#ea580c" },
  { id: 3, name: "Sung Jinwoo", color: "#6d28d9" },
  { id: 4, name: "Tanjiro Kamado", color: "#059669" },
  { id: 5, name: "Monkey D. Luffy", color: "#dc2626" },
  { id: 6, name: "Itachi Uchiha", color: "#991b1b" }
];

module.exports.config = {
  name: "banner3",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Multi-style anime banner generator",
  commandCategory: "game",
  usages: "[find <id>]",
  cooldowns: 5
};

module.exports.run = async function ({ api, args, event }) {
  if (args[0] === "find") {
    const id = parseInt(args[1], 10) || 1;
    const preset = PRESETS.find((p) => p.id === id) || PRESETS[0];
    return api.sendMessage(`🎨 Preset #${preset.id}: ${preset.name} (${preset.color})`, event.threadID, event.messageID);
  }

  return api.sendMessage(
    "Reply with Style number (1-4):\n1. Cyber Neon\n2. Minimal Split\n3. Diagonal Studio\n4. Classic Dark",
    event.threadID,
    (err, info) => {
      if (err || !info) return;
      global.client.handleReply.push({
        step: 1,
        name: "banner3",
        author: event.senderID,
        messageID: info.messageID
      });
    },
    event.messageID
  );
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  if (String(handleReply.author) !== String(event.senderID)) {
    return api.sendMessage("শুধুমাত্র কমান্ড দেওয়া ইউজার রিপ্লাই দিতে পারবেন।", event.threadID, event.messageID);
  }

  const { threadID, messageID, senderID } = event;

  if (handleReply.step === 1) {
    const style = parseInt(event.body, 10);
    if (!Number.isFinite(style) || style < 1 || style > 4) {
      return api.sendMessage("দয়া করে 1 থেকে 4 এর মধ্যে একটি নম্বর দিন।", threadID, messageID);
    }
    try { api.unsendMessage(handleReply.messageID); } catch {}
    return api.sendMessage(
      `Style ${style} selected. Reply with character ID (1-${PRESETS.length}):`,
      threadID,
      (err, info) => {
        if (err || !info) return;
        global.client.handleReply.push({
          step: 2,
          name: "banner3",
          author: senderID,
          style,
          messageID: info.messageID
        });
      },
      messageID
    );
  }

  if (handleReply.step === 2) {
    try { api.unsendMessage(handleReply.messageID); } catch {}
    const charId = Math.max(1, Math.min(PRESETS.length, parseInt(event.body, 10) || 1));
    return api.sendMessage(
      "Reply with your main display name:",
      threadID,
      (err, info) => {
        if (err || !info) return;
        global.client.handleReply.push({
          step: 3,
          name: "banner3",
          author: senderID,
          style: handleReply.style,
          charId,
          messageID: info.messageID
        });
      },
      messageID
    );
  }

  if (handleReply.step === 3) {
    try { api.unsendMessage(handleReply.messageID); } catch {}
    return api.sendMessage(
      "Reply with your subtitle / handle:",
      threadID,
      (err, info) => {
        if (err || !info) return;
        global.client.handleReply.push({
          step: 4,
          name: "banner3",
          author: senderID,
          style: handleReply.style,
          charId: handleReply.charId,
          mainName: event.body,
          messageID: info.messageID
        });
      },
      messageID
    );
  }

  if (handleReply.step === 4) {
    try { api.unsendMessage(handleReply.messageID); } catch {}
    return api.sendMessage(
      'Reply with a color hex (e.g. #0ea5e9) or "no" for default:',
      threadID,
      (err, info) => {
        if (err || !info) return;
        global.client.handleReply.push({
          step: 5,
          name: "banner3",
          author: senderID,
          style: handleReply.style,
          charId: handleReply.charId,
          mainName: handleReply.mainName,
          subName: event.body,
          messageID: info.messageID
        });
      },
      messageID
    );
  }

  if (handleReply.step === 5) {
    try { api.unsendMessage(handleReply.messageID); } catch {}
    const preset = PRESETS.find((p) => p.id === handleReply.charId) || PRESETS[0];
    const color = /^no$/i.test(String(event.body || "").trim())
      ? preset.color
      : String(event.body || "").trim() || preset.color;
    const mainName = String(handleReply.mainName || "MAMUN_BOT").slice(0, 24);
    const subName = String(handleReply.subName || "@hunterking42").slice(0, 32);

    try {
      const outDir = path.join(__dirname, "tad");
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, `banner3_${Date.now()}.png`);

      const portraitUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        `${preset.name} anime character artwork clean studio`
      )}?width=640&height=640&nologo=true&safe=true`;
      const portrait = await loadImageSafe(portraitUrl);

      const canvas = createCanvas(1200, 675);
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, 1200, 675);

      // Style accent geometry
      ctx.fillStyle = color;
      if (handleReply.style === 2) {
        ctx.fillRect(0, 0, 480, 675);
      } else if (handleReply.style === 3) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(640, 0);
        ctx.lineTo(440, 675);
        ctx.lineTo(0, 675);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(0, 0, 1200, 14);
        ctx.fillRect(0, 661, 1200, 14);
      }

      if (portrait) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(720, 75, 420, 525, 24);
        ctx.clip();
        ctx.drawImage(portrait, 720, 75, 420, 525);
        ctx.restore();
      }

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 64px Sans";
      const lines = wrapCanvasText(ctx, mainName.toUpperCase(), 620);
      ctx.fillText(lines[0], 72, 290);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "32px Sans";
      ctx.fillText(subName, 72, 355);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "20px Sans";
      ctx.fillText(`Style #${handleReply.style} · ${preset.name} · Al Mamun khan`, 72, 600);

      fs.writeFileSync(outPath, canvas.toBuffer("image/png"));

      return api.sendMessage(
        {
          body: `✨ আপনার স্টাইল ব্যানার তৈরি হয়েছে!`,
          attachment: fs.createReadStream(outPath)
        },
        threadID,
        () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
        messageID
      );
    } catch (err) {
      return api.sendMessage("❌ ব্যানার তৈরি করতে সমস্যা হয়েছে।", threadID, messageID);
    }
  }
};