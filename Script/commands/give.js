const fs = require("fs-extra");
const path = require("path");

module.exports.config = {
  name: "give",
  version: "2.0.0",
  hasPermssion: 2,
  credits: "Al Mamun khan",
  description: "Admin-only command script sender",
  commandCategory: "Admin",
  usages: "[command filename]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const target = String(args[0] || "").trim().replace(/[^a-zA-Z0-9._-]/g, "");
  if (!target) {
    const files = fs.readdirSync(__dirname).filter((f) => f.endsWith(".js")).slice(0, 30);
    return api.sendMessage(
      `📂 মোট ${files.length}+ কমান্ড ফাইল আছে।\nব্যবহার: \`give help.js\``,
      threadID,
      messageID
    );
  }

  const fileName = target.endsWith(".js") ? target : `${target}.js`;
  const filePath = path.join(__dirname, fileName);
  if (!fs.existsSync(filePath)) {
    return api.sendMessage(`❌ "${fileName}" ফাইলটি খুঁজে পাওয়া যায়নি।`, threadID, messageID);
  }

  return api.sendMessage(
    { body: `📄 Requested module: ${fileName}`, attachment: fs.createReadStream(filePath) },
    threadID,
    messageID
  );
};
