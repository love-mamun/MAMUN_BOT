const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "🌍",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Islamic reflection card on Earth / Universe",
  commandCategory: "noprefix",
  usages: "🌍",
  cooldowns: 5
};

async function sendWorldCard(api, event) {
  const { threadID, messageID, senderID } = event;
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `world_${Date.now()}.png`);
  const text = "আল্লাহ যে কতোটা মহান, আকাশ ও পৃথিবীর সৃষ্টি দেখলেই তা উপলব্ধি করা যায়। সুবহানাল্লাহ! 🌍✨";

  try {
    const buf = await renderQuoteBoardCard({
      title: "SUBHANALLAH · CREATION OF ALLAH",
      subtitle: "MAMUN_BOT · Al Mamun khan (@hunterking42)",
      text,
      theme: "board",
      uid: senderID
    });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: text, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage(text, threadID, messageID);
  }
}

module.exports.handleEvent = async ({ api, event }) => {
  const body = String(event.body || "").trim().toLowerCase();
  if (!body) return;
  const triggers = ["🌍", "🌎", "🌏", "🌐", "world"];
  if (triggers.some((t) => body.startsWith(t))) {
    return sendWorldCard(api, event);
  }
};

module.exports.run = async ({ api, event }) => {
  return sendWorldCard(api, event);
};