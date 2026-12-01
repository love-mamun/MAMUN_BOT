const fs = require("fs-extra");
const path = require("path");
const { URL } = require("url");
const { fetchImageBuffer } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "ss",
  version: "1.1.0",
  credits: "Al Mamun khan",
  hasPermssion: 0,
  usePrefix: true,
  prefix: true,
  description: "Take a screenshot of a safe public website",
  commandCategory: "utility",
  category: "utility",
  usages: "ss [URL]",
  coolDowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const rawUrl = String(args.join(" ") || "").trim();
  if (!rawUrl) {
    return api.sendMessage("Please provide a valid URL (e.g. ss https://example.com).", threadID, messageID);
  }

  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  let parsed;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return api.sendMessage("Invalid URL format.", threadID, messageID);
  }

  const blocklistPath = path.join(__dirname, "cache", "pornlist.txt");
  if (!global.moduleData.pornList && fs.existsSync(blocklistPath)) {
    global.moduleData.pornList = fs
      .readFileSync(blocklistPath, "utf-8")
      .split("\n")
      .filter((site) => site && !site.startsWith("#"))
      .map((site) => site.replace(/^0\.0\.0\.0\s+/, "").trim().toLowerCase());
  }

  const host = parsed.hostname.toLowerCase();
  if (
    Array.isArray(global.moduleData.pornList) &&
    global.moduleData.pornList.some((blocked) => blocked && (host === blocked || host.endsWith(`.${blocked}`)))
  ) {
    return api.sendMessage("⚠️ Unsafe / NSFW website blocked.", threadID, messageID);
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `ss_${threadID}_${senderID}_${Date.now()}.png`);

  try {
    const thumbUrl = `https://image.thum.io/get/width/1280/crop/720/noanimate/${normalizedUrl}`;
    const buf = await fetchImageBuffer(thumbUrl);
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: `📸 Website Screenshot: ${normalizedUrl}`, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to take a screenshot: ${err.message}`, threadID, messageID);
  }
};
