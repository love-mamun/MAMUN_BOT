const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");
const { loadImageSafe, fetchAvatarSafe, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "cardinfo7",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Create profile info card",
  commandCategory: "info",
  usages: "[@mention | reply]",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, Users }) {
  const { senderID, threadID, messageID } = event;
  const uid =
    event.type === "message_reply" && event.messageReply
      ? event.messageReply.senderID
      : Object.keys(event.mentions || {})[0] || senderID;

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `cardinfo7_${uid}_${Date.now()}.png`);

  try {
    let userName = (await Users.getNameUser(uid).catch(() => null)) || "Facebook User";
    let gender = "Not listed";
    let profileUrl = `https://facebook.com/${uid}`;

    try {
      const info = await api.getUserInfo(uid);
      const u = info?.[uid];
      if (u) {
        userName = u.name || userName;
        gender = u.gender === 2 ? "Male" : u.gender === 1 ? "Female" : "Private";
        profileUrl = u.profileUrl || profileUrl;
      }
    } catch {}

    const baseImage = await loadImageSafe("https://i.imgur.com/rqbC4ES.jpg");
    let buf;
    if (baseImage) {
      const avBuf = await fetchAvatarSafe(uid, userName, 300);
      const baseAvata = await loadImage(avBuf);
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.drawImage(baseAvata, 910, 465, 229, 229);
      ctx.font = "bold 34px Sans";
      ctx.fillStyle = "#00FFFF";
      ctx.fillText(`Name: ${userName}`, 340, 560);
      ctx.fillText(`Gender: ${gender}`, 1245, 448);
      ctx.fillText(`UID: ${uid}`, 814, 728);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: userName,
        subtitle: `UID: ${uid} · Gender: ${gender}`,
        text: `Profile: ${profileUrl}`,
        theme: "slate",
        uid
      });
    }

    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Could not create info card: ${err.message}`, threadID, messageID);
  }
};