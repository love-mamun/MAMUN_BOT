const fs = require("fs");
const { getOwnerAvatarPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "mamun",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "auto reply to owner mention",
  commandCategory: "noprefix",
  usages: "mamun",
  cooldowns: 5
};

module.exports.handleEvent = async ({ api, event, Users }) => {
  const text = String(event.body || "");
  const lower = text.toLowerCase();
  if (
    lower.startsWith("mamun") ||
    lower.startsWith("al mamun") ||
    lower.startsWith("hunterking42") ||
    lower.startsWith("@hunterking42")
  ) {
    const name = (await Users.getNameUser(event.senderID).catch(() => "Friend")) || "Friend";
    const body = `╭•┄┅════❁🌺❁════┅┄•╮
 প্রিয় মানুষ ডুবে থাকুক হৃদয়ের বিশাল গভীরতায় 🌸
╰•┄┅════❁🌺❁════┅┄•╯

${name}, Al Mamun khan এর Facebook: https://www.facebook.com/hunterking42 (@hunterking42)
⋆✦⋆⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⋆✦⋆`;
    const avatar = getOwnerAvatarPath();
    if (avatar && fs.existsSync(avatar)) {
      return api.sendMessage(
        { body, attachment: fs.createReadStream(avatar) },
        event.threadID,
        event.messageID
      );
    }
    return api.sendMessage(body, event.threadID, event.messageID);
  }
};

module.exports.run = async ({ api, event }) => {
  return api.sendMessage(
    "Al Mamun khan (@hunterking42)\nFacebook: https://www.facebook.com/hunterking42",
    event.threadID,
    event.messageID
  );
};