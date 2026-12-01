const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

module.exports.config = {
  name: "fbget",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Download audio or video from a replied Facebook media attachment",
  commandCategory: "utilities",
  usages: "audio | video (reply to media)",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
  const mode = String(args[0] || "video").toLowerCase();
  if (mode !== "audio" && mode !== "video") {
    return api.sendMessage("ব্যবহার: যেকোনো ভিডিও/অডিও মেসেজে রিপ্লাই দিয়ে `fbget video` অথবা `fbget audio` লিখুন।", event.threadID, event.messageID);
  }

  const att = event.messageReply?.attachments?.[0] || event.attachments?.[0];
  const mediaUrl = att?.playableUrl || att?.url;
  if (!mediaUrl) {
    return api.sendMessage("দয়া করে একটি Facebook ভিডিও বা অডিও মেসেজে রিপ্লাই দিয়ে কমান্ডটি দিন।", event.threadID, event.messageID);
  }

  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const ext = mode === "audio" ? "mp3" : "mp4";
  const outPath = path.join(outDir, `fbget_${Date.now()}.${ext}`);

  try {
    const res = await axios.get(mediaUrl, { responseType: "arraybuffer", timeout: 20000 });
    fs.writeFileSync(outPath, Buffer.from(res.data));
    return api.sendMessage(
      { body: `✅ ডাউনলোড সম্পন্ন হয়েছে (${mode})!`, attachment: fs.createReadStream(outPath) },
      event.threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      event.messageID
    );
  } catch {
    return api.sendMessage("❌ মিডিয়া ডাউনলোড করা যায়নি।", event.threadID, event.messageID);
  }
};