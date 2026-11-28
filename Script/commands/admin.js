const fs = require("fs-extra");
const path = require("path");
const moment = require("moment-timezone");
const { fetchImageBuffer, getOwnerAvatarPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "admin",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Show Owner Info",
  commandCategory: "info",
  usages: "",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  const time = moment().tz("Asia/Dhaka").format("DD/MM/YYYY hh:mm:ss A");
  const ownerUid = (global.config.ADMINBOT && global.config.ADMINBOT[0]) || "100048922626201";
  const body = `
┏━━━━━━━━━━━━━━━━━━━━━┓
┃      🌟 𝗢𝗪𝗡𝗘𝗥 𝗜𝗡𝗙𝗢 🌟      
┣━━━━━━━━━━━━━━━━━━━━━┫
┃ 👤 𝐍𝐚𝐦𝐞      : Al Mamun khan
┃ 🌐 𝐇𝐚𝐧𝐝𝐥𝐞    : @hunterking42
┃ 📧 𝐄𝐦𝐚𝐢𝐥     : almamunking72@gmail.com
┣━━━━━━━━━━━━━━━━━━━━━┫
┃ 💻 𝐆𝐢𝐭𝐇𝐮𝐛    : https://github.com/love-mamun/MAMUN_BOT
┃ 🌐 𝐅𝐚𝐜𝐞𝐛𝗼𝗼𝐤 : https://www.facebook.com/hunterking42
┣━━━━━━━━━━━━━━━━━━━━━┫
┃ 🕒 𝐔𝐩𝐝𝐚𝐭𝐞𝐝 𝐓𝐢𝐦𝐞: ${time}
┗━━━━━━━━━━━━━━━━━━━━━┛`;

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const tmpPath = path.join(cacheDir, `admin_${Date.now()}.png`);

  try {
    const graphUrl = `https://graph.facebook.com/${encodeURIComponent(ownerUid)}/picture?height=720&width=720&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    const buf = await fetchImageBuffer(graphUrl);
    fs.writeFileSync(tmpPath, buf);
    return api.sendMessage(
      { body, attachment: fs.createReadStream(tmpPath) },
      event.threadID,
      () => { try { fs.unlinkSync(tmpPath); } catch {} },
      event.messageID
    );
  } catch {
    const localAvatar = getOwnerAvatarPath();
    if (localAvatar) {
      return api.sendMessage(
        { body, attachment: fs.createReadStream(localAvatar) },
        event.threadID,
        event.messageID
      );
    }
    return api.sendMessage(body, event.threadID, event.messageID);
  }
};
