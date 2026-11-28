const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "fbpost",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Create a styled Facebook post card",
  commandCategory: "Edit-img",
  usages: "fbpost [text]",
  cooldowns: 10
};

module.exports.run = async function ({ api, event, args, Users }) {
  const { senderID, threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) {
    return api.sendMessage(
      `Wrong format\nUse: ${global.config.PREFIX || "/"}${this.config.name} [text]`,
      threadID,
      messageID
    );
  }

  const name = (await Users.getNameUser(senderID).catch(() => "Facebook User")) || "Facebook User";
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `fbpost_${senderID}_${Date.now()}.png`);

  try {
    const buf = await renderQuoteBoardCard({
      title: name,
      subtitle: "Public Post · Just now 🌐",
      text,
      theme: "white",
      uid: senderID,
      footer: "Facebook Post Card • Al Mamun khan (@hunterking42)"
    });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Failed to render Facebook post card: ${err.message}`, threadID, messageID);
  }
};