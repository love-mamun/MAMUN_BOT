const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { fetchImageBuffer, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "meme",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Random SFW meme image",
  commandCategory: "Image",
  usages: "meme",
  cooldowns: 4
};

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID } = event;
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `meme_${Date.now()}.jpg`);

  try {
    const res = await axios.get("https://meme-api.com/gimme", { timeout: 8000 });
    const post = res.data;
    if (post && !post.nsfw && post.url) {
      const buf = await fetchImageBuffer(post.url);
      fs.writeFileSync(outPath, buf);
      return api.sendMessage(
        {
          body: `😂 ${post.title || "Random SFW Meme"}\n— Made by Al Mamun khan (@hunterking42)`,
          attachment: fs.createReadStream(outPath)
        },
        threadID,
        () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
        messageID
      );
    }
  } catch {
    // Fall back to local Canvas meme card
  }

  const jokes = [
    "প্রোগ্রামার যখন বলে 'আমার পিসিতে তো ঠিকই চলছিল' 😅",
    "রাত ৩টায় কোড রান হওয়ার পর: আমি নিজেও জানি না কীভাবে কাজ করলো!",
    "৯৯টা বাগ ঠিক করার পর ১০০তম লাইনে সেমিকোলন মিসিং! 💻"
  ];
  const card = await renderQuoteBoardCard({
    title: "MEME CORNER",
    subtitle: "Al Mamun khan (@hunterking42)",
    text: jokes[Math.floor(Math.random() * jokes.length)],
    theme: "slate"
  });
  fs.writeFileSync(outPath, card);
  return api.sendMessage(
    { body: "😂 আজকের মিম!", attachment: fs.createReadStream(outPath) },
    threadID,
    () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
    messageID
  );
};