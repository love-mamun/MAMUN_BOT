const fs = require("fs");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "programmer",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Developer & programmer status reply",
  commandCategory: "noprefix",
  usages: "programmer",
  cooldowns: 5
};

module.exports.handleEvent = async ({ api, event, Threads }) => {
  const content = event.body ? String(event.body) : "";
  const body = content.toLowerCase().trim();
  const threadDataObj = (await Threads.getData(event.threadID).catch(() => null)) || {};
  if (threadDataObj.data && threadDataObj.data.programmer === false) return;

  if (body.startsWith("programmer")) {
    const replies = [
      "╭•┄┅════❁💻❁════┅┄•╮\n Al Mamun khan (@hunterking42)\n Full-Stack & Bot Developer\n╰•┄┅════❁💻❁════┅┄•╯",
      "╭•┄┅════❁💻❁════┅┄•╮\n Coding Mode Active ⚡\n GitHub: github.com/love-mamun/MAMUN_BOT\n╰•┄┅════❁💻❁════┅┄•╯"
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];
    const banner = getBrandBannerPath();
    if (banner && fs.existsSync(banner)) {
      return api.sendMessage(
        { body: reply, attachment: fs.createReadStream(banner) },
        event.threadID,
        event.messageID
      );
    }
    return api.sendMessage(reply, event.threadID, event.messageID);
  }
};

module.exports.languages = {
  vi: { on: "on", off: "off", successText: "success!" },
  en: { on: "on", off: "off", successText: "success!" }
};

module.exports.run = async ({ api, event, Threads, getText }) => {
  const { threadID, messageID } = event;
  const threadObj = (await Threads.getData(threadID).catch(() => null)) || {};
  const data = threadObj.data || {};
  data.programmer = data.programmer === false;
  await Threads.setData(threadID, { data });
  global.data.threadData.set(threadID, data);
  return api.sendMessage(
    `${data.programmer ? getText("on") : getText("off")} ${getText("successText")}`,
    threadID,
    messageID
  );
};