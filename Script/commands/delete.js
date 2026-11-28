const fs = require("fs-extra");
const path = require("path");
const Jimp = require("jimp");
const { fetchAvatarSafe, renderTwoAvatarMemeCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "delete",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Playful trash-bin delete meme for tagged friend",
  commandCategory: "Image",
  usages: "[@mention]",
  cooldowns: 5
};

module.exports.run = async function ({ event, api, Users }) {
  const { threadID, messageID, senderID } = event;
  const mention = event.mentions ? Object.keys(event.mentions) : [];
  if (!mention[0]) return api.sendMessage("Please tag 1 person.", threadID, messageID);

  const one = senderID;
  const two = mention[0];
  const name1 = (await Users.getNameUser(one).catch(() => "Sender")) || "Sender";
  const name2 = (await Users.getNameUser(two).catch(() => "Target")) || "Target";

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `delete_${one}_${two}_${Date.now()}.png`);
  const tplPath = path.join(cacheDir, "toilet1.png");

  try {
    if (fs.existsSync(tplPath)) {
      const tpl = await Jimp.read(tplPath);
      const avTwoBuf = await fetchAvatarSafe(two, name2, 200);
      const circleTwo = await Jimp.read(avTwoBuf);
      tpl.resize(748, 356).composite(circleTwo.resize(100, 100), 30, 65);
      await tpl.writeAsync(outPath);
    } else {
      const buf = await renderTwoAvatarMemeCard({
        title: "🗑️ RECYCLE BIN",
        subtitle: `${name1} dragged ${name2} to Recycle Bin!`,
        uid1: one,
        uid2: two,
        label1: name1,
        label2: name2,
        accent: "#ef4444",
        badge: "🗑️"
      });
      fs.writeFileSync(outPath, buf);
    }

    return api.sendMessage(
      {
        body: "আবর্জনা মুছে ফেলা হচ্ছে 😮‍💨💀🖱️",
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch (err) {
    return api.sendMessage(`Error creating image: ${err.message}`, threadID, messageID);
  }
};