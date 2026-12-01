const moment = require("moment-timezone");

module.exports.config = {
  name: "autotime",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Automatic clean scheduled time greetings based on Dhaka time",
  commandCategory: "group messenger",
  usages: "[check]",
  cooldowns: 5
};

const SCHEDULE = {
  "06:00 AM": "☀️ সুপ্রভাত! ফজরের নামাজ আদায় করে নতুন দিন শুরু করুন। আজকের দিনটি আপনার জন্য শুভ হোক!",
  "09:00 AM": "🌤️ শুভ সকাল! সকালের নাস্তা করেছেন তো? কাজের দিন সুন্দরভাবে কাটুক।",
  "01:00 PM": "🕌 দুপুরের সময় হয়ে গেছে — যোহরের নামাজ ও দুপুরের খাবারের সময়!",
  "05:00 PM": "🌇 শুভ বিকেল! সারাদিনের ব্যস্ততার পর একটু বিশ্রাম নিন।",
  "08:00 PM": "🌙 শুভ সন্ধ্যা! এশার নামাজ ও রাতের খাবারের সময় হয়ে গেছে।",
  "11:00 PM": "✨ শুভ রাত্রি! সব কাজ গুছিয়ে শান্তিময় ঘুমের প্রস্তুতি নিন।"
};

let timerStarted = false;

module.exports.onLoad = (o) => {
  if (timerStarted) return;
  timerStarted = true;
  let lastSentKey = "";
  const timer = setInterval(() => {
    const nowStr = moment.tz("Asia/Dhaka").format("hh:mm A");
    const today = moment.tz("Asia/Dhaka").format("YYYY-MM-DD");
    const message = SCHEDULE[nowStr];
    const dedupKey = `${today}_${nowStr}`;
    if (message && lastSentKey !== dedupKey && Array.isArray(global.data?.allThreadID)) {
      lastSentKey = dedupKey;
      for (const threadID of global.data.allThreadID) {
        o.api.sendMessage(`⏰ [ ${nowStr} Dhaka ]\n${message}\n— MAMUN_BOT (@hunterking42)`, threadID, () => {});
      }
    }
  }, 45000);
  if (typeof timer.unref === "function") timer.unref();
};

module.exports.run = ({ api, event }) => {
  const now = moment.tz("Asia/Dhaka").format("hh:mm:ss A · DD/MM/YYYY");
  return api.sendMessage(`⏰ বর্তমান সময় (Dhaka): ${now}\nনির্ধারিত সময় অনুযায়ী গ্রুপে অটো শুভেচ্ছা পাঠানো হয়।`, event.threadID, event.messageID);
};
