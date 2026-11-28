const axios = require("axios");

module.exports.config = {
  name: "imgur",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Upload image or video attachment to Imgur URL",
  commandCategory: "other",
  usages: "[reply to photo/video | url]",
  cooldowns: 2
};

module.exports.run = async ({ api, event, args }) => {
  const mediaUrl =
    (event.messageReply &&
      Array.isArray(event.messageReply.attachments) &&
      event.messageReply.attachments[0] &&
      event.messageReply.attachments[0].url) ||
    args.join(" ").trim();

  if (!mediaUrl || !/^https?:\/\//i.test(mediaUrl)) {
    return api.sendMessage(
      "╭•┄┅══❁🌺❁══┅┄•╮\n আসসালামু আলাইকুম-!!🖤💫\n যে ছবি বা ভিডিওকে Imgur লিংক বানাতে চান সেটিতে রিপ্লাই দিয়ে imgur লিখুন অথবা সরাসরি লিংক দিন।\n╰•┄┅══❁🌺❁══┅┄•╯",
      event.threadID,
      event.messageID
    );
  }

  try {
    const apis = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json", { timeout: 8000 });
    const uploadBase = apis.data && apis.data.imgur;
    if (!uploadBase) throw new Error("Upload endpoint unavailable.");
    const res = await axios.get(`${uploadBase}/imgur?link=${encodeURIComponent(mediaUrl)}`, { timeout: 15000 });
    const img = res.data && res.data.uploaded && res.data.uploaded.image;
    if (!img) throw new Error("Imgur upload returned empty link.");
    return api.sendMessage(img, event.threadID, event.messageID);
  } catch (err) {
    return api.sendMessage(`❌ Imgur upload failed right now: ${err.message}`, event.threadID, event.messageID);
  }
};