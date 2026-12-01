const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "salam",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Auto reply to Assalamu Alaikum greetings",
  commandCategory: "noprefix",
  usages: "assalamu alaikum",
  cooldowns: 5
};

module.exports.handleEvent = async ({ api, event, Users }) => {
  const { threadID, messageID, senderID, body } = event;
  if (!body) return;

  const trimmed = body.trim().toLowerCase();
  const triggers = [
    "assalamu alaikum",
    "assalamualaikum",
    "আসসালামু আলাইকুম",
    "আসসালামু",
    "salam",
    "সালাম"
  ];
  if (!triggers.some((t) => trimmed.startsWith(t))) return;

  const name = (await Users.getNameUser(senderID)) || "প্রিয় বন্ধু";
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const cardPath = path.join(outDir, `salam_${Date.now()}.png`);

  try {
    const buf = await renderQuoteBoardCard({
      title: "ওয়ালাইকুমুস-সালাম ওয়া রাহমাতুল্লাহ",
      subtitle: `প্রিয় ${name}`,
      text: "আপনার ওপর শান্তি ও আল্লাহর রহমত বর্ষিত হোক। কেমন আছেন?",
      theme: "board",
      uid: senderID
    });
    fs.writeFileSync(cardPath, buf);
    return api.sendMessage(
      {
        body: `╭•┄┅════❁🌺❁════┅┄•╮\n   ওয়ালাইকুম সালাম ওয়া রাহমাতুল্লাহ! 🖤💫\n╰•┄┅════❁🌺❁════┅┄•╯\nপ্রিয় ${name}, আপনার দিনটি সুন্দর হোক!`,
        attachment: fs.createReadStream(cardPath)
      },
      threadID,
      () => { if (fs.existsSync(cardPath)) fs.unlinkSync(cardPath); },
      messageID
    );
  } catch {
    return api.sendMessage(`ওয়ালাইকুম সালাম ওয়া রাহমাতুল্লাহ, ${name}! 🌺`, threadID, messageID);
  }
};

module.exports.run = async ({ api, event, Users }) => {
  const name = (await Users.getNameUser(event.senderID)) || "প্রিয় বন্ধু";
  return api.sendMessage(`ওয়ালাইকুম সালাম ওয়া রাহমাতুল্লাহ, ${name}! 🌺`, event.threadID, event.messageID);
};