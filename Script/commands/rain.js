const fs = require("fs-extra");
const path = require("path");
const { renderWeatherEffectCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "rain",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Rain atmospheric text banner",
  commandCategory: "text maker",
  usages: "rain <text>",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const text = args.join(" ").trim() || (event.messageReply && event.messageReply.body) || "Rainy Vibes";
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `rain_${Date.now()}.png`);

  try {
    const buf = await renderWeatherEffectCard({ title: "Rain Edition", text, theme: "rain" });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: "🌧️ YOUR RAIN BANNER:", attachment: fs.createReadStream(outPath) },
      event.threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      event.messageID
    );
  } catch (err) {
    return api.sendMessage(`Error creating banner: ${err.message}`, event.threadID, event.messageID);
  }
};
