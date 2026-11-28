const fs = require("fs");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "🥺",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "auto reply to 🥺 emoji",
  commandCategory: "noprefix",
  usages: "🥺",
  cooldowns: 5
};

module.exports.handleEvent = async ({ api, event, Threads }) => {
  const content = event.body ? String(event.body) : "";
  const threadObj = (await Threads.getData(event.threadID).catch(() => null)) || {};
  if (threadObj.data && threadObj.data["🥺"] === false) return;

  if (content.startsWith("🥺")) {
    const replies = [
      "╭•┄┅════❁🌺❁════┅┄•╮\n মন খারাপ করো না, সব ঠিক হয়ে যাবে ইনশাআল্লাহ! 🥺✨\n╰•┄┅════❁🌺❁════┅┄•╯",
      "╭•┄┅════❁🌺❁════┅┄•╮\n কী হয়েছে বন্ধু? হাসিখুশি থাকো! 🥺🌸\n╰•┄┅════❁🌺❁════┅┄•╯"
    ];
    const msg = replies[Math.floor(Math.random() * replies.length)];
    const banner = getBrandBannerPath();
    if (banner && fs.existsSync(banner)) {
      return api.sendMessage(
        { body: msg, attachment: fs.createReadStream(banner) },
        event.threadID,
        event.messageID
      );
    }
    return api.sendMessage(msg, event.threadID, event.messageID);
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
  data["🥺"] = data["🥺"] === false;
  await Threads.setData(threadID, { data });
  global.data.threadData.set(threadID, data);
  return api.sendMessage(
    `${data["🥺"] ? getText("on") : getText("off")} ${getText("successText")}`,
    threadID,
    messageID
  );
};