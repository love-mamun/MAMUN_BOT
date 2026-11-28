const fs = require("fs-extra");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "rules",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Important community group rules",
  commandCategory: "notes",
  usages: "rules",
  cooldowns: 5
};

module.exports.run = async ({ api, event }) => {
  const body = `✨ আসসালামু আলাইকুম 🖤💫
📜 𝐆𝐑𝐎𝐔𝐏 & 𝐁𝐎𝐓 𝐑𝐔𝐋𝐄𝐒 📜

🕋 「১」 এই গ্রুপে সবার সাথে ভদ্র ও সম্মানজনক আচরণ বজায় রাখুন।
🕋 「২」 কোনো প্রকার ১৮+ / অশ্লীল ছবি, ভিডিও বা খারাপ ভাষা ব্যবহার করা সম্পূর্ণ নিষেধ।
🕋 「৩」 স্প্যাম, অযাচিত লিংক বা ফিশিং লিংক শেয়ার করা যাবে না।
🕋 「৪」 বড়দের সম্মান এবং ছোটদের স্নেহ করুন।
🕋 「৫」 সকল ধর্মের মানুষের প্রতি সম্মান প্রদর্শন করুন।
🕋 「৬」 বট বা অ্যাডমিনদের সাথে অযথা ঝগড়া বা খারাপ ব্যবহার করবেন না।

⋆✦⋆⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⋆✦⋆
🤖 Al Mamun khan Bot (@hunterking42)`;

  const banner = getBrandBannerPath();
  if (banner && fs.existsSync(banner)) {
    return api.sendMessage(
      { body, attachment: fs.createReadStream(banner) },
      event.threadID,
      event.messageID
    );
  }
  return api.sendMessage(body, event.threadID, event.messageID);
};
