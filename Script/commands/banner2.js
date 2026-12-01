const fs = require("fs");
const path = require("path");
const { createCanvas } = require("canvas");
const { loadImageSafe, wrapCanvasText } = require("../../utils/canvasTemplates");

const CHARACTER_LIST = [
  { id: 1, name: "Naruto Uzumaki", colorBg: "#f97316" },
  { id: 2, name: "Sasuke Uchiha", colorBg: "#4f46e5" },
  { id: 3, name: "Gojo Satoru", colorBg: "#0284c7" },
  { id: 4, name: "Tanjiro Kamado", colorBg: "#059669" },
  { id: 5, name: "Nezuko Kamado", colorBg: "#db2777" },
  { id: 6, name: "Monkey D. Luffy", colorBg: "#dc2626" },
  { id: 7, name: "Roronoa Zoro", colorBg: "#15803d" },
  { id: 8, name: "Levi Ackerman", colorBg: "#334155" },
  { id: 9, name: "Eren Yeager", colorBg: "#0f766e" },
  { id: 10, name: "Mikasa Ackerman", colorBg: "#be123c" },
  { id: 11, name: "Sung Jinwoo", colorBg: "#6d28d9" },
  { id: 12, name: "Itachi Uchiha", colorBg: "#991b1b" }
];

module.exports.config = {
  name: "banner2",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Interactive vertical anime poster banner",
  commandCategory: "game",
  usages: "[list | find <id>]",
  cooldowns: 5
};

module.exports.run = async function ({ api, args, event }) {
  const prefix = global.config?.PREFIX || "/";
  if (args[0] === "list") {
    const listText = CHARACTER_LIST.map((c) => `[ ${c.id} ] ${c.name} (${c.colorBg})`).join("\n");
    return api.sendMessage(
      `🎭 Anime Character List:\n${listText}\n\nUse: ${prefix}banner2 (and reply step-by-step)`,
      event.threadID,
      event.messageID
    );
  }

  if (args[0] === "find") {
    const idx = parseInt(args[1], 10);
    const found = CHARACTER_LIST.find((c) => c.id === idx) || CHARACTER_LIST[0];
    return api.sendMessage(
      `🎭 Character #${found.id}: ${found.name} · Default Color: ${found.colorBg}`,
      event.threadID,
      event.messageID
    );
  }

  return api.sendMessage(
    `Reply with a character ID (1-${CHARACTER_LIST.length}) or type "${prefix}banner2 list" to browse:`,
    event.threadID,
    (err, info) => {
      if (err || !info) return;
      global.client.handleReply.push({
        step: 1,
        name: this.config.name,
        author: event.senderID,
        messageID: info.messageID
      });
    },
    event.messageID
  );
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  if (String(event.senderID) !== String(handleReply.author)) {
    return api.sendMessage("শুধুমাত্র কমান্ড দেওয়া ইউজার রিপ্লাই দিতে পারবেন।", event.threadID, event.messageID);
  }

  const { threadID, messageID, senderID } = event;
  if (handleReply.step === 1) {
    try { api.unsendMessage(handleReply.messageID); } catch {}
    const charId = Math.max(1, Math.min(CHARACTER_LIST.length, parseInt(event.body, 10) || 1));
    return api.sendMessage(
      `Selected Character #${charId}. Reply with your display name:`,
      threadID,
      (err, info) => {
        if (err || !info) return;
        global.client.handleReply.push({
          step: 2,
          name: "banner2",
          charId,
          author: senderID,
          messageID: info.messageID
        });
      },
      messageID
    );
  }

  if (handleReply.step === 2) {
    try { api.unsendMessage(handleReply.messageID); } catch {}
    return api.sendMessage(
      `Name set to "${event.body}". Reply with a color hex (or "no" for default):`,
      threadID,
      (err, info) => {
        if (err || !info) return;
        global.client.handleReply.push({
          step: 3,
          name: "banner2",
          charId: handleReply.charId,
          title: event.body,
          author: senderID,
          messageID: info.messageID
        });
      },
      messageID
    );
  }

  if (handleReply.step === 3) {
    try { api.unsendMessage(handleReply.messageID); } catch {}
    const preset = CHARACTER_LIST.find((c) => c.id === handleReply.charId) || CHARACTER_LIST[0];
    const color = /^no$/i.test(String(event.body || "").trim())
      ? preset.colorBg
      : String(event.body || "").trim() || preset.colorBg;
    const title = String(handleReply.title || preset.name).slice(0, 26);

    try {
      const outDir = path.join(__dirname, "wall");
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, `banner2_${Date.now()}.png`);

      const portraitUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        `${preset.name} anime portrait stylized poster art`
      )}?width=720&height=960&nologo=true&safe=true`;
      const portrait = await loadImageSafe(portraitUrl);

      const canvas = createCanvas(900, 1440);
      const ctx = canvas.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 900, 1440);
      grad.addColorStop(0, "#090d16");
      grad.addColorStop(1, color);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 900, 1440);

      // Background watermark typography
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.font = "bold 128px Sans";
      ctx.textAlign = "center";
      ctx.fillText(title.toUpperCase(), 450, 250);
      ctx.fillText(title.toUpperCase(), 450, 1260);

      if (portrait) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(110, 290, 680, 820, 36);
        ctx.clip();
        ctx.drawImage(portrait, 110, 290, 680, 820);
        ctx.restore();
      }

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 66px Sans";
      const wrapped = wrapCanvasText(ctx, title, 760);
      ctx.fillText(wrapped[0], 450, 1190);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "24px Sans";
      ctx.fillText(`${preset.name} · Al Mamun khan (@hunterking42)`, 450, 1380);

      fs.writeFileSync(outPath, canvas.toBuffer("image/png"));

      return api.sendMessage(
        {
          body: `🖼️ আপনার পোস্টার ব্যানার তৈরি হয়েছে! (${preset.name})`,
          attachment: fs.createReadStream(outPath)
        },
        threadID,
        () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
        messageID
      );
    } catch (err) {
      return api.sendMessage("❌ ব্যানার তৈরি করা যায়নি।", threadID, messageID);
    }
  }
};