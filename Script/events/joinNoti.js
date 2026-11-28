const fs = require("fs-extra");
const path = require("path");
const { getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "joinNoti",
  eventType: ["log:subscribe"],
  version: "1.1.0",
  credits: "Al Mamun khan",
  description: "Notification of bots or people entering groups with welcome card",
  dependencies: {
    "fs-extra": "",
    path: ""
  }
};

module.exports.onLoad = function () {
  const dir1 = path.join(__dirname, "cache", "joinvideo");
  const dir2 = path.join(dir1, "randomgif");
  fs.mkdirSync(dir2, { recursive: true });
};

module.exports.run = async function ({ api, event }) {
  const { threadID } = event;
  const prefix = global.config.PREFIX || "/";
  const botName = global.config.BOTNAME || "Al Mamun khan (@hunterking42)";
  const added = (event.logMessageData && event.logMessageData.addedParticipants) || [];
  const banner = getBrandBannerPath();

  if (added.some((i) => i.userFbId == api.getCurrentUserID())) {
    try {
      api.changeNickname(`[ ${prefix} ] • ${botName}`, threadID, api.getCurrentUserID());
    } catch {}

    const body = `╭•┄┅═══❁🌺❁═══┅┄•╮
   আসসালামু আলাইকুম-!!🖤💫
╰•┄┅═══❁🌺❁═══┅┄•╯

𝐓𝐡𝐚𝐧𝐤 𝐲𝐨𝐮 𝐬𝐨 𝐦𝐮𝐜𝐡 𝐟𝐨𝐫 𝐚𝐝𝐝𝐢𝐧𝐠 𝐦𝐞 𝐭𝐨 𝐲𝐨𝐮𝐫 𝐠𝐫𝐨𝐮𝐩 🖤🤗

𝐓𝐨 𝐯𝐢𝐞𝐰 𝐚𝐧𝐲 𝐜𝐨𝐦𝐦𝐚𝐧𝐝:
${prefix}help
${prefix}menu

𝐁𝐎𝐓 𝐍𝐀𝐌𝐄 : ${botName}
⋆✦⋆⎯⎯⎯⎯⎯⎯⎯⎯⎯⋆✦⋆`;

    return api.sendMessage(
      banner && fs.existsSync(banner) ? { body, attachment: fs.createReadStream(banner) } : body,
      threadID
    );
  }

  try {
    const info = await api.getThreadInfo(threadID);
    const threadName = (info && info.threadName) || "this group";
    const participantIDs = (info && info.participantIDs) || [];
    const threadData = global.data.threadData.get(parseInt(threadID, 10)) || {};

    const mentions = [];
    const nameArray = [];
    const memLength = [];
    let i = 0;

    for (const participant of added) {
      const userName = participant.fullName || "New Member";
      nameArray.push(userName);
      if (participant.userFbId) {
        mentions.push({ tag: userName, id: participant.userFbId });
      }
      memLength.push(Math.max(1, participantIDs.length - i++));
    }
    memLength.sort((a, b) => a - b);

    let msg =
      typeof threadData.customJoin === "undefined"
        ? "╭•┄┅═══❁🌺❁═══┅┄•╮\n   আসসালামু আলাইকুম-!!🖤\n╰•┄┅═══❁🌺❁═══┅┄•╯\n\n✨ 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 𝐍𝐄𝐖 𝐌𝐄𝐌𝐁𝐄𝐑 ✨\n[ {name} ]\n\nগ্রুপ: {threadName}\nমেম্বার নং: {soThanhVien}\n\n🌸 Al Mamun khan (@hunterking42) BOT 🌸"
        : threadData.customJoin;

    msg = msg
      .replace(/\{name}/g, nameArray.join(", "))
      .replace(/\{type}/g, memLength.length > 1 ? "Friends" : "Friend")
      .replace(/\{soThanhVien}/g, memLength.join(", "))
      .replace(/\{threadName}/g, threadName);

    const randomDir = path.join(__dirname, "cache", "joinvideo", "randomgif");
    fs.mkdirSync(randomDir, { recursive: true });
    const randomFiles = fs.readdirSync(randomDir).filter((f) => /\.(gif|jpg|jpeg|png|mp4)$/i.test(f));

    let attachment;
    if (randomFiles.length > 0) {
      const picked = randomFiles[Math.floor(Math.random() * randomFiles.length)];
      attachment = fs.createReadStream(path.join(randomDir, picked));
    } else if (banner && fs.existsSync(banner)) {
      attachment = fs.createReadStream(banner);
    }

    return api.sendMessage(
      attachment ? { body: msg, attachment, mentions } : { body: msg, mentions },
      threadID
    );
  } catch (e) {
    console.log(e);
  }
};
