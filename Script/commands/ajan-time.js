const axios = require("axios");

module.exports.config = {
  name: "ajan",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "আজানের সময়সূচী (বাংলাদেশ / যেকোনো শহর)",
  commandCategory: "AutoTime",
  usages: "[city]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const city = args.join(" ").trim() || "Dhaka, Bangladesh";
  try {
    const res = await axios.get("https://api.aladhan.com/v1/timingsByAddress", {
      params: { address: city, method: 1 },
      timeout: 10000
    });
    const t = res.data?.data?.timings;
    const date = res.data?.data?.date?.readable || "";
    if (!t) throw new Error("No timings returned");

    const msg = [
      `🕌 আজানের সময়সূচী — ${city}`,
      date ? `📅 তারিখ: ${date}` : "",
      `• ফজর (Fajr): ${t.Fajr}`,
      `• সূর্যোদয় (Sunrise): ${t.Sunrise}`,
      `• যোহর (Dhuhr): ${t.Dhuhr}`,
      `• আসর (Asr): ${t.Asr}`,
      `• মাগরিব (Maghrib): ${t.Maghrib}`,
      `• এশা (Isha): ${t.Isha}`,
      "",
      "— Al Mamun khan (@hunterking42)"
    ]
      .filter(Boolean)
      .join("\n");

    return api.sendMessage(msg, event.threadID, event.messageID);
  } catch {
    return api.sendMessage("❌ আজানের সময়সূচী লোড করা যায়নি, শহরের নাম চেক করে আবার চেষ্টা করুন।", event.threadID, event.messageID);
  }
};
