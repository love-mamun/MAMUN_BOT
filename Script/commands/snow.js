const fs = require("fs-extra");
const path = require("path");
const { renderWeatherEffectCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "transformer2",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Frost / cyber snow text banner",
  commandCategory: "text maker",
  usages: "transformer2 <text>",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const text = args.join(" ").trim() || (event.messageReply && event.messageReply.body) || "MAMUN BOT";
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `snow_${Date.now()}.png`);

  try {
    const buf = await renderWeatherEffectCard({ title: "Frost Cyber Logo", text, theme: "snow" });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: "❄️ YOUR BANNER:", attachment: fs.createReadStream(outPath) },
      event.threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      event.messageID
    );
  } catch (err) {
    return api.sendMessage(`Error creating banner: ${err.message}`, event.threadID, event.messageID);
  }
};