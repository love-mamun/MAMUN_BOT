const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");
const {
  loadImageSafe,
  fetchAvatarSafe,
  renderQuoteBoardCard
} = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "chor",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Funny meme poster for a tagged user",
  commandCategory: "Picture",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async ({ event, api, Users }) => {
  const { threadID, messageID, senderID } = event;
  const id = (event.mentions && Object.keys(event.mentions)[0]) || senderID;
  const name = (await Users.getNameUser(id).catch(() => "Suspect")) || "Suspect";

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `chor_${id}_${Date.now()}.jpg`);

  try {
    const bg = await loadImageSafe("https://i.imgur.com/ES28alv.png");
    let buf;
    if (bg) {
      const canvas = createCanvas(500, 670);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bg, 0, 0, 500, 670);
      const avBuf = await fetchAvatarSafe(id, name, 256);
      const avImg = await loadImage(avBuf);
      ctx.drawImage(avImg, 48, 410, 111, 111);
      buf = canvas.toBuffer("image/png");
    } else {
      buf = await renderQuoteBoardCard({
        title: "🕵️ MYSTERY REVEALED!",
        subtitle: `Suspect: ${name}`,
        text: `${name} was caught sneaking midnight snacks from the kitchen! 🍪👻`,
        theme: "gold",
        uid: id
      });
    }

    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      {
        body: `╭──────•◈•───────╮\n Al Mamun khan Bot \n\nমুরগির ডিম চুরি করতে গিয়া ধরা খাইসে 🐸👻\n\n BOT OWNER Al Mamun khan (@hunterking42)\n╰──────•◈•───────╯`,
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (e) {
    return api.sendMessage(`Error creating meme: ${e.message}`, threadID, messageID);
  }
};