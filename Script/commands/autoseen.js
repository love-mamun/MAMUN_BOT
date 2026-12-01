const fs = require("fs-extra");
const path = require("path");

const STATE_FILE = path.join(__dirname, "cache", "autoseen.txt");

module.exports.config = {
  name: "autoseen",
  version: "1.1.0",
  hasPermssion: 2,
  credits: "Al Mamun khan",
  description: "Enable or disable auto mark-as-seen when new messages arrive",
  commandCategory: "tools",
  usages: "on/off",
  cooldowns: 5
};

module.exports.handleEvent = async ({ api }) => {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
      fs.writeFileSync(STATE_FILE, "false", "utf8");
    }
    const isOn = fs.readFileSync(STATE_FILE, "utf8").trim() === "true";
    if (isOn && typeof api.markAsReadAll === "function") {
      api.markAsReadAll(() => {});
    }
  } catch {}
};

module.exports.run = async ({ api, event, args }) => {
  const { threadID, messageID } = event;
  const prefix = global.config?.PREFIX || "/";
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });

  const mode = String(args[0] || "").toLowerCase();
  if (mode === "on") {
    fs.writeFileSync(STATE_FILE, "true", "utf8");
    return api.sendMessage("✅ Auto-seen চালু করা হয়েছে।", threadID, messageID);
  }
  if (mode === "off") {
    fs.writeFileSync(STATE_FILE, "false", "utf8");
    return api.sendMessage("⏸️ Auto-seen বন্ধ করা হয়েছে।", threadID, messageID);
  }
  return api.sendMessage(`ব্যবহার: ${prefix}autoseen on অথবা ${prefix}autoseen off`, threadID, messageID);
};
