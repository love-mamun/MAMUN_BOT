const fs = require("fs-extra");
const path = require("path");
const { fetchImageBuffer } = require("../../utils/canvasTemplates");

const NSFW_BLOCK = /\b(nsfw|nude|naked|porn|sex|hentai|erotic|bikini|lingerie|boobs|dick|pussy)\b/i;

module.exports.config = {
  name: "create",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate SFW AI artwork",
  commandCategory: "create-images",
  usages: "create [prompt]",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  const { threadID, messageID } = event;
  const query = args.join(" ").trim();
  if (!query) {
    return api.sendMessage("Please enter a prompt (e.g. create serene lake at sunrise).", threadID, messageID);
  }
  if (NSFW_BLOCK.test(query)) {
    return api.sendMessage("⚠️ 18+ / NSFW prompts are not allowed.", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `create_${Date.now()}.png`);

  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(query)}?width=1024&height=1024&nologo=true&safe=true`;
    const buf = await fetchImageBuffer(url);
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: `✨ Generated artwork for: ${query}`, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Image generation failed: ${err.message}`, threadID, messageID);
  }
};