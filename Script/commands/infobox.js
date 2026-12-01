const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "infobox",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Render visual group info card",
  commandCategory: "Info",
  usages: "infobox",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `infobox_${threadID}_${Date.now()}.png`);

  try {
    const threadInfo = await api.getThreadInfo(threadID);
    const title = args.join(" ").trim() || threadInfo.threadName || "Group Box";
    const male = (threadInfo.userInfo || []).filter((u) => u.gender === "MALE").length;
    const female = (threadInfo.userInfo || []).filter((u) => u.gender === "FEMALE").length;
    const members = (threadInfo.participantIDs || []).length;
    const admins = (threadInfo.adminIDs || []).length;
    const msgs = threadInfo.messageCount || 0;

    const summary = `Members: ${members} · Admins: ${admins} · Male: ${male} · Female: ${female} · Total Messages: ${msgs}`;
    const buf = await renderQuoteBoardCard({
      title,
      subtitle: `Group ID: ${threadID}`,
      text: summary,
      theme: "slate"
    });

    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Could not build group info card: ${err.message}`, threadID, messageID);
  }
};