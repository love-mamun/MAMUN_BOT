const fs = require("fs");
const path = require("path");
const { fetchImageBuffer } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "flux",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Flux SFW Image Generator",
  commandCategory: "𝗜𝗠𝗔𝗚𝗘 𝗚𝗘𝗡𝗘𝗥𝗔𝗧𝗢𝗥",
  usages: "{pn} [prompt] --ratio 16:9",
  cooldowns: 15
};

const NSFW_BLOCK = /\b(nsfw|nude|naked|porn|sex|hentai|erotic|bikini|lingerie|boobs|dick|pussy)\b/i;

function ratioToSize(ratio) {
  const map = {
    "1:1": [1024, 1024],
    "16:9": [1280, 720],
    "9:16": [720, 1280],
    "4:3": [1024, 768],
    "3:4": [768, 1024],
    "1024x1024": [1024, 1024]
  };
  return map[ratio] || [1024, 1024];
}

module.exports.run = async ({ event, args, api }) => {
  const raw = args.join(" ").trim();
  if (!raw) {
    return api.sendMessage("Please provide an image prompt (e.g. flux futuristic Dhaka skyline --ratio 16:9).", event.threadID, event.messageID);
  }
  if (NSFW_BLOCK.test(raw)) {
    return api.sendMessage("⚠️ NSFW / 18+ image prompts are blocked.", event.threadID, event.messageID);
  }

  const [prompt, ratio = "1:1"] = raw.includes("--ratio")
    ? raw.split("--ratio").map((s) => s.trim())
    : [raw, "1:1"];
  const [width, height] = ratioToSize(ratio);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `flux_${Date.now()}.jpg`);

  const startTime = Date.now();
  const waitMessage = await api.sendMessage("Generating SFW image, please wait... ✨", event.threadID);
  api.setMessageReaction("⌛", event.messageID, () => {}, true);

  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&nologo=true&safe=true&model=flux`;
    const buf = await fetchImageBuffer(url);
    fs.writeFileSync(outPath, buf);
    const timeTaken = ((Date.now() - startTime) / 1000).toFixed(2);
    api.setMessageReaction("✅", event.messageID, () => {}, true);
    if (waitMessage && waitMessage.messageID) {
      try { api.unsendMessage(waitMessage.messageID); } catch {}
    }

    return api.sendMessage(
      {
        body: `Here's your image (${width}x${height} in ${timeTaken}s)`,
        attachment: fs.createReadStream(outPath)
      },
      event.threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      event.messageID
    );
  } catch (e) {
    api.setMessageReaction("❌", event.messageID, () => {}, true);
    return api.sendMessage(`Error generating image: ${e.message}`, event.threadID, event.messageID);
  }
};
