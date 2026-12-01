const fs = require("fs-extra");
const path = require("path");
const { fetchImageBuffer, fetchAvatarSafe } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "ckbot",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Check user, group, or bot admin information",
  commandCategory: "Media",
  usages: "[user | user @tag | box | admin]",
  cooldowns: 4
};

module.exports.run = async ({ api, event, args }) => {
  const { threadID, messageID, senderID } = event;
  const threadSetting = global.data.threadData.get(parseInt(threadID, 10)) || {};
  const prefix = threadSetting.hasOwnProperty("PREFIX") ? threadSetting.PREFIX : global.config.PREFIX;

  if (!args.length) {
    return api.sendMessage(
      `Usage:\n• ${prefix}${this.config.name} user — Your info\n• ${prefix}${this.config.name} user @tag — Tagged user info\n• ${prefix}${this.config.name} box — Current group info\n• ${prefix}${this.config.name} admin — Bot owner info`,
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `ckbot_${Date.now()}.png`);

  try {
    if (args[0] === "box") {
      const targetTid = args[1] || threadID;
      const threadInfo = await api.getThreadInfo(targetTid);
      const maleCount = (threadInfo.userInfo || []).filter((u) => u.gender === "MALE").length;
      const femaleCount = (threadInfo.userInfo || []).filter((u) => u.gender === "FEMALE").length;
      const approval = threadInfo.approvalMode ? "On" : "Off";

      const body = [
        `📌 Group: ${threadInfo.threadName || "Group"}`,
        `🆔 TID: ${targetTid}`,
        `🛡 Approval: ${approval}`,
        `😀 Emoji: ${threadInfo.emoji || "Default"}`,
        `👥 Members: ${(threadInfo.participantIDs || []).length} (Admins: ${(threadInfo.adminIDs || []).length})`,
        `👨 Male: ${maleCount} | 👩 Female: ${femaleCount}`,
        `💬 Total Messages: ${threadInfo.messageCount || 0}`
      ].join("\n");

      if (threadInfo.imageSrc) {
        try {
          const buf = await fetchImageBuffer(threadInfo.imageSrc);
          fs.writeFileSync(outPath, buf);
          return api.sendMessage(
            { body, attachment: fs.createReadStream(outPath) },
            threadID,
            () => { try { fs.unlinkSync(outPath); } catch {} },
            messageID
          );
        } catch {}
      }
      return api.sendMessage(body, threadID, messageID);
    }

    if (args[0] === "admin") {
      const adminUid = (global.config.ADMINBOT && global.config.ADMINBOT[0]) || "61551846081032";
      const avBuf = await fetchAvatarSafe(adminUid, "Al Mamun", 512);
      fs.writeFileSync(outPath, avBuf);
      return api.sendMessage(
        {
          body: `———» ADMIN BOT «———\n❯ Name: Al Mamun khan (@hunterking42)\n❯ Facebook: https://www.facebook.com/hunterking42\n❯ Bot: ${global.config.BOTNAME}`,
          attachment: fs.createReadStream(outPath)
        },
        threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} },
        messageID
      );
    }

    if (args[0] === "user") {
      const mentions = Object.keys(event.mentions || {});
      let id = senderID;
      if (mentions.length) id = mentions[0];
      else if (args[1]) id = args[1];
      else if (event.type === "message_reply" && event.messageReply) id = event.messageReply.senderID;

      const data = await api.getUserInfo(id);
      const u = data?.[id] || {};
      const gender = u.gender === 2 ? "Male" : u.gender === 1 ? "Female" : "Private";
      const isFriend = u.isFriend ? "Yes" : "No";
      const avBuf = await fetchAvatarSafe(id, u.name || "User", 512);
      fs.writeFileSync(outPath, avBuf);

      return api.sendMessage(
        {
          body: `👤 Name: ${u.name || "User"}\n🔗 Profile: ${u.profileUrl || `https://facebook.com/${id}`}\n🏷 Username: ${u.vanity || "None"}\n🆔 UID: ${id}\n⚧ Gender: ${gender}\n🤝 Friend with bot: ${isFriend}`,
          attachment: fs.createReadStream(outPath)
        },
        threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} },
        messageID
      );
    }

    return api.sendMessage(`Unknown option "${args[0]}". Try: ${prefix}${this.config.name}`, threadID, messageID);
  } catch (err) {
    return api.sendMessage(`Error: ${err.message}`, threadID, messageID);
  }
};