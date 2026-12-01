const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "namaz",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "দৈনিক নামাজের সময়সূচী ও কার্ড",
  commandCategory: "time",
  usages: "[city]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const city = args.join(" ").trim() || "Dhaka, Bangladesh";

  try {
    const res = await axios.get("https://api.aladhan.com/v1/timingsByAddress", {
      params: { address: city, method: 1 },
      timeout: 10000
    });
    const t = res.data?.data?.timings;
    const date = res.data?.data?.date?.readable || "";
    if (!t) throw new Error("No timings");

    const schedule = `Fajr: ${t.Fajr} | Dhuhr: ${t.Dhuhr} | Asr: ${t.Asr} | Maghrib: ${t.Maghrib} | Isha: ${t.Isha}`;
    const body = [
      `🕌 নামাজের সময়সূচী (${city})`,
      date ? `📅 ${date}` : "",
      `• ফজর: ${t.Fajr}`,
      `• যোহর: ${t.Dhuhr}`,
      `• আসর: ${t.Asr}`,
      `• মাগরিব: ${t.Maghrib}`,
      `• এশা: ${t.Isha}`
    ]
      .filter(Boolean)
      .join("\n");

    const outDir = path.join(__dirname, "cache");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `namaz_${Date.now()}.png`);
    const card = await renderQuoteBoardCard({
      title: `NAMAZ SCHEDULE · ${city.toUpperCase()}`,
      subtitle: date || "Islamic Prayer Timings",
      text: schedule,
      theme: "board"
    });
    fs.writeFileSync(outPath, card);

    return api.sendMessage(
      { body, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    return api.sendMessage("❌ নামাজের সময়সূচী পাওয়া যায়নি।", threadID, messageID);
  }
};
