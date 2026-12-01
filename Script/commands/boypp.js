const fs = require("fs-extra");
const path = require("path");
const { fetchImageBuffer, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "boy pp",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Random Islamic boy profile artwork",
  commandCategory: "Random-IMG",
  usages: "boy pp",
  cooldowns: 4
};

const PROMPTS = [
  "handsome muslim boy wearing white panjabi and kufi cap, serene mosque courtyard, soft sunlight, digital portrait",
  "young muslim man in traditional islamic attire standing in masjid archways, golden hour portrait photography",
  "modest muslim boy smiling with islamic calligraphy aesthetic backdrop, clean artistic portrait",
  "muslim young man reading Quran in peaceful sunlit room, modest aesthetic portrait"
];

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID } = event;
  const outDir = path.join(__dirname, "cache");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `boypp_${Date.now()}.jpg`);

  try {
    const prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=768&height=768&nologo=true&safe=true&seed=${Date.now() % 10000}`;
    const buf = await fetchImageBuffer(url);
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      {
        body: "🕌 ইসলামিক বয় প্রোফাইল পিকচার (Al Mamun khan)",
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  } catch {
    const card = await renderQuoteBoardCard({
      title: "ISLAMIC BOY PROFILE",
      subtitle: "Al Mamun khan (@hunterking42)",
      text: "সুন্দর চরিত্রই একজন মুমিনের আসল পরিচয়।",
      theme: "board"
    });
    fs.writeFileSync(outPath, card);
    return api.sendMessage(
      {
        body: "🕌 ইসলামিক প্রোফাইল কার্ড",
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
      messageID
    );
  }
};