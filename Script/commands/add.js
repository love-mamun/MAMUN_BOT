const axios = require("axios");

module.exports.config = {
  name: "add",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Submit a SFW clip URL to the shared video collection",
  commandCategory: "media",
  usages: "[reply to video] [name]",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  try {
    const imageUrl =
      event.messageReply &&
      Array.isArray(event.messageReply.attachments) &&
      event.messageReply.attachments[0] &&
      event.messageReply.attachments[0].url;
    if (!imageUrl) {
      return api.sendMessage("❌ Please reply to a video or image attachment first.", event.threadID, event.messageID);
    }

    const videoName = args.join(" ").trim();
    if (!videoName) {
      return api.sendMessage("Please provide a name for the video.", event.threadID, event.messageID);
    }

    const apisRes = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json", { timeout: 8000 });
    const uploadBase = apisRes.data && apisRes.data.imgur;
    const apiBase = apisRes.data && apisRes.data.api;
    if (!uploadBase || !apiBase) {
      throw new Error("Video registry endpoints unavailable.");
    }

    const imgurResponse = await axios.get(`${uploadBase}/imgur?link=${encodeURIComponent(imageUrl)}`, { timeout: 15000 });
    const imgurLink = imgurResponse.data && imgurResponse.data.uploaded && imgurResponse.data.uploaded.image;
    if (!imgurLink) throw new Error("Failed to host media link.");

    const response = await axios.get(
      `${apiBase}/video/random?name=${encodeURIComponent(videoName)}&url=${encodeURIComponent(imgurLink)}`,
      { timeout: 10000 }
    );

    return api.sendMessage(
      `💌 URL ADDED SUCCESSFULLY\n🟡 NAME: ${response.data.name || videoName}\n🖇️ URL: ${response.data.url || imgurLink}`,
      event.threadID,
      event.messageID
    );
  } catch (e) {
    return api.sendMessage(`An error occurred: ${e.message}`, event.threadID, event.messageID);
  }
};