const fs = require("fs-extra");
const path = require("path");
const { URL } = require("url");

module.exports.config = {
  name: "screenshot",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Screenshot a safe public website (blocks adult/unsafe domains)",
  commandCategory: "Tiện Ích",
  usages: "[url site]",
  cooldowns: 5
};

module.exports.onLoad = async () => {
  fs.mkdirSync(path.join(__dirname, "cache"), { recursive: true });
};

module.exports.run = async ({ event, api, args }) => {
  const rawUrl = String(args[0] || "").trim();
  if (!rawUrl) {
    return api.sendMessage("Please provide a valid URL (e.g. https://example.com).", event.threadID, event.messageID);
  }
  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  let parsed;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return api.sendMessage("Invalid URL format.", event.threadID, event.messageID);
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
    return api.sendMessage("⚠️ Unsafe / NSFW website blocked.", event.threadID, event.messageID);
  }

  const outPath = path.join(__dirname, "cache", `${event.threadID}-${event.senderID}-ss.png`);
  try {
    await global.utils.downloadFile(
      `https://image.thum.io/get/width/1280/crop/720/noanimate/${normalizedUrl}`,
      outPath
    );
    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      event.threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      event.messageID
    );
  } catch {
    return api.sendMessage("Could not capture a screenshot for that URL.", event.threadID, event.messageID);
  }
};
