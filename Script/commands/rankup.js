const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "rankup",
  version: "7.4.0",
  hasPermssion: 1,
  credits: "Al Mamun khan",
  description: "Announce rankup for each group user",
  commandCategory: "Edit-IMG",
  cooldowns: 2
};

module.exports.handleEvent = async function ({ api, event, Currencies, Users, getText }) {
  const threadID = String(event.threadID);
  const senderID = String(event.senderID);
  const thread = global.data.threadData.get(threadID) || {};

  let exp = ((await Currencies.getData(senderID).catch(() => null)) || {}).exp || 0;
  exp += 1;
  if (isNaN(exp)) return;

  if (typeof thread.rankup !== "undefined" && thread.rankup === false) {
    await Currencies.setData(senderID, { exp }).catch(() => {});
    return;
  }

  const curLevel = Math.floor(Math.sqrt(1 + (4 * exp) / 3 + 1) / 2);
  const level = Math.floor(Math.sqrt(1 + (4 * (exp + 1)) / 3 + 1) / 2);

  if (level > curLevel && level !== 1) {
    const name =
      (global.data.userName && global.data.userName.get(senderID)) ||
      (await Users.getNameUser(senderID).catch(() => "Member")) ||
      "Member";

    let messageText =
      typeof thread.customRankup === "undefined" ? getText("levelup") : thread.customRankup;
    messageText = String(messageText)
      .replace(/\{name}/g, name)
      .replace(/\{level}/g, level);

    const outDir = path.join(__dirname, "noprefix", "rankup");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `rankup_${senderID}_${Date.now()}.png`);

    try {
      const buf = await renderQuoteBoardCard({
        title: `🎉 LEVEL UP • LVL ${level}`,
        subtitle: name,
        text: `${name} just leveled up to Level ${level}! Keep chatting and having fun.`,
        theme: "gold",
        uid: senderID,
        footer: "Rankup System • Al Mamun khan (@hunterking42)"
      });
      fs.writeFileSync(outPath, buf);
      api.sendMessage(
        {
          body: messageText,
          mentions: [{ tag: name, id: senderID }],
          attachment: fs.createReadStream(outPath)
        },
        threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} }
      );
    } catch {
      api.sendMessage(
        { body: messageText, mentions: [{ tag: name, id: senderID }] },
        threadID
      );
    }
  }

  await Currencies.setData(senderID, { exp }).catch(() => {});
};

module.exports.languages = {
  vi: {
    off: "𝗧𝗮̆́𝘁",
    on: "𝗕𝗮̣̂𝘁",
    successText: "thành công thông báo rankup ✨",
    levelup: "🌸 Chúc mừng {name} vừa đạt tới level {level} 🌸"
  },
  en: {
    on: "on",
    off: "off",
    successText: "success notification rankup!",
    levelup: "🎉 {name}, you have reached level {level}!"
  }
};

module.exports.run = async function ({ api, event, Threads, getText }) {
  const { threadID, messageID } = event;
  const threadObj = (await Threads.getData(threadID).catch(() => null)) || {};
  const data = threadObj.data || {};
  data.rankup = typeof data.rankup === "undefined" || data.rankup === false;
  await Threads.setData(threadID, { data });
  global.data.threadData.set(threadID, data);
  return api.sendMessage(
    `${data.rankup ? getText("on") : getText("off")} ${getText("successText")}`,
    threadID,
    messageID
  );
};