const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { fetchImageBuffer } = require("../../utils/canvasTemplates");

const NSFW_QUERY_BLOCK = /\b(porn|xxx|hentai|nsfw|nude|naked|boob|tits|pussy|dick|cock|penis|vagina|sex|sexy|bikini|lingerie|erotic|mia khalifa|sunny leone|johnny sins|playboy|rule34|nhentai|milf|onlyfans|adult)\b/i;

module.exports.config = {
  name: "pin",
  version: "1.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Safe Pinterest image search",
  commandCategory: "Search",
  usages: "[keyword]-[count] (e.g. pin nature landscape-4)",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const raw = args.join(" ").trim();
  if (!raw) {
    return api.sendMessage(
      "Format: pin <keyword>-<count>\nExample: pin sunset mountains-4\nউদাহরণ: pin প্রকৃতি-4",
      threadID,
      messageID
    );
  }

  let keyword = raw;
  let count = 4;
  if (raw.includes("-")) {
    const idx = raw.lastIndexOf("-");
    keyword = raw.slice(0, idx).trim();
    const parsed = parseInt(raw.slice(idx + 1).trim(), 10);
    if (!Number.isNaN(parsed)) count = Math.max(1, Math.min(8, parsed));
  }

  if (!keyword) {
    return api.sendMessage("Please enter a valid search keyword.", threadID, messageID);
  }
  if (NSFW_QUERY_BLOCK.test(keyword)) {
    return api.sendMessage("⚠️ 18+ / NSFW image searches are not allowed.", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const savedPaths = [];

  try {
    let urls = [];
    try {
      const apis = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json", { timeout: 7000 });
      const base = apis.data && apis.data.api;
      if (base) {
        const res = await axios.get(`${base}/pinterest?search=${encodeURIComponent(keyword)}`, { timeout: 10000 });
        if (Array.isArray(res.data?.data)) urls = res.data.data;
      }
    } catch {}

    if (!urls.length) {
      urls = Array.from({ length: count }, (_, i) =>
        `https://image.pollinations.ai/prompt/${encodeURIComponent(keyword)}?width=768&height=768&seed=${Date.now() + i}&nologo=true&safe=true`
      );
    }

    const attachments = [];
    for (let i = 0; i < Math.min(count, urls.length); i++) {
      try {
        const buf = await fetchImageBuffer(urls[i]);
        const filePath = path.join(cacheDir, `pin_${Date.now()}_${i}.jpg`);
        fs.writeFileSync(filePath, buf);
        savedPaths.push(filePath);
        attachments.push(fs.createReadStream(filePath));
      } catch {}
    }

    if (!attachments.length) {
      return api.sendMessage(`No images found for "${keyword}".`, threadID, messageID);
    }

    return api.sendMessage(
      {
        body: `🔎 Found ${attachments.length} image(s) for: ${keyword}`,
        attachment: attachments
      },
      threadID,
      () => {
        for (const p of savedPaths) {
          try { fs.unlinkSync(p); } catch {}
        }
      },
      messageID
    );
  } catch (err) {
    for (const p of savedPaths) {
      try { fs.unlinkSync(p); } catch {}
    }
    return api.sendMessage(`Image search failed: ${err.message}`, threadID, messageID);
  }
};