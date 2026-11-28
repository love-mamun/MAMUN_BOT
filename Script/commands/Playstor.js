const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");
const {
  loadImageSafe,
  fetchAvatarSafe,
  renderQuoteBoardCard
} = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "playstore",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate Play Store app badge for a user",
  commandCategory: "User",
  usages: "[@mention optional]",
  cooldowns: 5
};

module.exports.run = async function ({ Users, api, event }) {
  const { threadID, messageID, senderID } = event;
  const id = (event.mentions && Object.keys(event.mentions)[0]) || senderID;
  const name = (await Users.getNameUser(id).catch(() => "App User")) || "App User";

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const pathImg = path.join(cacheDir, `playstore_${id}_${Date.now()}.png`);

  try {
    const baseImage = await loadImageSafe("https://imgur.com/KDKgqvq.png");
    const avBuf = await fetchAvatarSafe(id, name, 256);
    const avImg = await loadImage(avBuf);

    let buf;
    if (baseImage) {
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 34px Sans";
      ctx.fillStyle = "#000000";
      ctx.fillText(name, 200, 150);
      ctx.drawImage(avImg, 65, 142, 70, 70);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: `${name} App`,
        subtitle: "Google Play · ★★★★★ 4.9 · Free",
        text: `Install ${name} Official App — Trending #1 in Entertainment!`,
        theme: "white",
        uid: id
      });
    }

    fs.writeFileSync(pathImg, buf);
    return api.sendMessage(
      { body: `📱 ${name} on Play Store`, attachment: fs.createReadStream(pathImg) },
      threadID,
      () => { try { fs.unlinkSync(pathImg); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Error generating card: ${err.message}`, threadID, messageID);
  }
};