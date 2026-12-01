const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");
const { loadImageSafe, fetchAvatarSafe, wrapCanvasText, renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "tweet-tag",
  version: "7.4.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Generate a social post card for yourself or tagged user",
  commandCategory: "Edit-Img",
  usages: "[text]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Users }) {
  const { senderID, threadID, messageID } = event;
  const text = args.join(" ").trim();
  if (!text) return api.sendMessage("Enter the post text.", threadID, messageID);

  const uid =
    event.type === "message_reply" && event.messageReply
      ? event.messageReply.senderID
      : Object.keys(event.mentions || {})[0] || senderID;

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `tweettag_${uid}_${Date.now()}.png`);

  try {
    const userName = (await Users.getNameUser(uid).catch(() => "User")) || "User";
    const baseImage = await loadImageSafe("https://i.ibb.co/xq3jLQm/Picsart-22-08-15-23-51-29-721.jpg");
    let buf;
    if (baseImage) {
      const avBuf = await fetchAvatarSafe(uid, userName, 200);
      const baseAvata = await loadImage(avBuf);
      const canvas = createCanvas(baseImage.width, baseImage.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      ctx.drawImage(baseAvata, 53, 35, 85, 85);
      ctx.font = "400 24px Sans";
      ctx.fillStyle = "#000000";
      ctx.fillText(wrapCanvasText(ctx, text, 650).join("\n"), 56, 180);
      ctx.font = "bold 20px Sans";
      ctx.fillStyle = "#3A3B3C";
      ctx.fillText(userName, 153, 99);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: userName,
        subtitle: "Social Post",
        text,
        theme: "white",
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
    return api.sendMessage(`Failed to generate post card: ${err.message}`, threadID, messageID);
  }
};
