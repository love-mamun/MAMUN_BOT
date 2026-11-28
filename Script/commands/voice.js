const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { transcribeVoice, generateVoiceReply, formatGeminiError } = require("../../utils/gemini");
const { getStore } = require("../../utils/store");

module.exports.config = {
  name: "voice",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Transcribe Messenger voice clips or generate bilingual WAV voice replies",
  commandCategory: "AI",
  usages: "[reply to voice note] | tts <text>",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, type, messageReply } = event;
  const store = getStore();
  const threadCfg = store.getThreadConfig(threadID);

  const sub = (args[0] || "").toLowerCase();
  if (sub === "tts" || sub === "say") {
    const text = args.slice(1).join(" ").trim();
    if (!text) {
      return api.sendMessage(
        "🔊 ভয়েস তৈরি করতে টেক্সট লিখুন: `/voice tts আসসালামু আলাইকুম সবাইকে`\n(Usage: /voice tts <text>)",
        threadID,
        messageID
      );
    }

    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });
    const wavPath = path.join(cacheDir, `tts_${Date.now()}_${Math.random().toString(16).slice(2)}.wav`);

    try {
      const wavBuffer = await generateVoiceReply({ text });
      fs.writeFileSync(wavPath, wavBuffer);
      return api.sendMessage(
        {
          body: "🔊 ভয়েস বার্তা (Generated Audio):",
          attachment: fs.createReadStream(wavPath)
        },
        threadID,
        () => {
          fs.unlink(wavPath, () => {});
        },
        messageID
      );
    } catch (err) {
      fs.unlink(wavPath, () => {});
      return api.sendMessage(formatGeminiError(err), threadID, messageID);
    }
  }

  if (type === "message_reply" && messageReply && Array.isArray(messageReply.attachments)) {
    const audioAtt = messageReply.attachments.find((a) => a && (a.type === "audio" || a.type === "video") && a.url);
    if (!audioAtt) {
      return api.sendMessage(
        "🎙️ অনুগ্রহ করে কোনো ভয়েস বা অডিও মেসেজে রিপ্লাই দিয়ে `/voice` লিখুন।\n(Please reply to a voice/audio attachment.)",
        threadID,
        messageID
      );
    }

    try {
      const resp = await axios.get(audioAtt.url, { responseType: "arraybuffer", timeout: 15000 });
      const rawMime = String(resp.headers["content-type"] || "audio/mp4").split(";")[0].trim();
      const mimeType = rawMime.startsWith("audio/") || rawMime.startsWith("video/") ? rawMime : "audio/mp4";
      const transcript = await transcribeVoice({
        audioBase64: Buffer.from(resp.data).toString("base64"),
        mimeType,
        langMode: threadCfg.lang || "auto"
      });
      return api.sendMessage(
        `🎙️ ভয়েস ট্রান্সক্রিপশন (Voice Transcript):\n\n${transcript || "(No speech detected)"}`,
        threadID,
        messageID
      );
    } catch (err) {
      return api.sendMessage(formatGeminiError(err), threadID, messageID);
    }
  }

  return api.sendMessage(
    "🎙️ ভয়েস নোট টেক্সটে রূপান্তর করতে অডিও মেসেজে রিপ্লাই দিয়ে `/voice` লিখুন, অথবা অডিও বানাতে `/voice tts <টেক্সট>` ব্যবহার করুন।\n(Reply to a voice note with /voice, or use /voice tts <text>)",
    threadID,
    messageID
  );
};
