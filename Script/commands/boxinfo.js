const fs = require("fs-extra");
const path = require("path");
const { fetchImageBuffer, getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "groupinfo",
  version: "1.1.0",
  hasPermssion: 1,
  credits: "Al Mamun khan",
  description: "View current group information",
  commandCategory: "Box",
  usages: "groupinfo",
  cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID } = event;
  try {
    const threadInfo = await api.getThreadInfo(threadID);
    const threadMem = (threadInfo.participantIDs || []).length;
    const male = (threadInfo.userInfo || []).filter((u) => u.gender === "MALE").length;
    const female = (threadInfo.userInfo || []).filter((u) => u.gender === "FEMALE").length;
    const admins = (threadInfo.adminIDs || []).length;
    const approval = threadInfo.approvalMode ? "Turned on" : "Turned off";

    const body = [
      `🔧 Group Name: ${threadInfo.threadName || "Group"}`,
      `🔧 Group ID: ${threadInfo.threadID}`,
      `🔧 Approval: ${approval}`,
      `🔧 Emoji: ${threadInfo.emoji || "Default"}`,
      `🔧 Total Members: ${threadMem}`,
      `🔧 Male: ${male} | Female: ${female}`,
      `🔧 Administrators: ${admins}`,
      `🔧 Total Messages: ${threadInfo.messageCount || 0}`,
      "",
      "Made with ❤️ by: Al Mamun khan (@hunterking42)"
    ].join("\n");

    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });
    const outPath = path.join(cacheDir, `groupinfo_${threadID}_${Date.now()}.png`);

    if (threadInfo.imageSrc) {
      try {
        const buf = await fetchImageBuffer(threadInfo.imageSrc);
        fs.writeFileSync(outPath, buf);
        return api.sendMessage(
          { body, attachment: fs.createReadStream(outPath) },
          threadID,
          () => { try { fs.unlinkSync(outPath); } catch {} },
          messageID
        );
      } catch {}
    }

    const banner = getBrandBannerPath();
    if (banner) {
      return api.sendMessage({ body, attachment: fs.createReadStream(banner) }, threadID, messageID);
    }
    return api.sendMessage(body, threadID, messageID);
  } catch (err) {
    return api.sendMessage(`Failed to fetch group info: ${err.message}`, threadID, messageID);
  }
};