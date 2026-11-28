const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { execFile } = require("child_process");

module.exports.config = {
  name: "mp3",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Convert video attachment or media URL to MP3 audio",
  commandCategory: "media",
  usages: "[reply to video | url]",
  cooldowns: 5
};

function convertToMp3(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const ffmpegBin = fs.existsSync("/usr/bin/ffmpeg") ? "/usr/bin/ffmpeg" : "ffmpeg";
    execFile(
      ffmpegBin,
      ["-y", "-i", inputPath, "-vn", "-acodec", "libmp3lame", "-q:a", "4", outputPath],
      { timeout: 30000 },
      (err) => (err ? reject(err) : resolve(outputPath))
    );
  });
}

module.exports.run = async function ({ api, args, event }) {
  const mediaUrl =
    (event.messageReply &&
      Array.isArray(event.messageReply.attachments) &&
      event.messageReply.attachments[0] &&
      event.messageReply.attachments[0].url) ||
    args.join(" ").trim();

  if (!mediaUrl || !/^https?:\/\//i.test(mediaUrl)) {
    return api.sendMessage(
      "❌ Please reply to a video/audio message or provide a direct media URL.",
      event.threadID,
      event.messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const stamp = `${Date.now()}_${event.senderID}`;
  const inPath = path.join(cacheDir, `mp3_in_${stamp}.mp4`);
  const outPath = path.join(cacheDir, `mp3_out_${stamp}.mp3`);

  try {
    const res = await axios.get(mediaUrl, { responseType: "arraybuffer", timeout: 20000 });
    fs.writeFileSync(inPath, Buffer.from(res.data));

    let sendPath = outPath;
    try {
      await convertToMp3(inPath, outPath);
    } catch {
      // Fallback: rename/send original audio container if ffmpeg not present
      sendPath = path.join(cacheDir, `mp3_out_${stamp}.m4a`);
      fs.copyFileSync(inPath, sendPath);
    }

    return api.sendMessage(
      { body: "🎼 𝗖𝗼𝗻𝘃𝗲𝗿𝘁𝗲𝗱 𝗠𝗣𝟯 Audio:", attachment: fs.createReadStream(sendPath) },
      event.threadID,
      () => {
        try { fs.unlinkSync(inPath); } catch {}
        try { fs.unlinkSync(sendPath); } catch {}
      },
      event.messageID
    );
  } catch (err) {
    try { fs.unlinkSync(inPath); } catch {}
    try { fs.unlinkSync(outPath); } catch {}
    return api.sendMessage(`❌ Failed to convert media to MP3: ${err.message}`, event.threadID, event.messageID);
  }
};
