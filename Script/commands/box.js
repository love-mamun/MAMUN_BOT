const fs = require("fs-extra");
const path = require("path");
const { fetchImageBuffer, getBrandBannerPath } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "group",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Manage group settings (name, emoji, admin, image, info)",
  commandCategory: "box",
  usages: "[name/emoji/admin/image/info]",
  cooldowns: 1
};

module.exports.run = async ({ api, event, args }) => {
  const sub = String(args[0] || "").toLowerCase();
  const replyText = event.messageReply && event.messageReply.body ? event.messageReply.body : "";

  if (!sub) {
    return api.sendMessage(
      "Group commands:\n• group name [new name]\n• group emoji [emoji]\n• group image (reply to image)\n• group admin [@mention or reply]\n• group info",
      event.threadID,
      event.messageID
    );
  }

  if (sub === "name") {
    const newName = args.slice(1).join(" ").trim() || replyText.trim();
    if (!newName) return api.sendMessage("Please provide a group name.", event.threadID, event.messageID);
    return api.setTitle(newName, event.threadID);
  }

  if (sub === "emoji") {
    const emoji = args[1] || replyText.trim();
    if (!emoji) return api.sendMessage("Please provide an emoji.", event.threadID, event.messageID);
    return api.changeThreadEmoji(emoji, event.threadID);
  }

  if (sub === "me" && String(args[1] || "").toLowerCase() === "admin") {
    const threadInfo = await api.getThreadInfo(event.threadID);
    const botIsAdmin = (threadInfo.adminIDs || []).some((el) => el.id == api.getCurrentUserID());
    if (!botIsAdmin) return api.sendMessage("The bot needs group admin rights first.", event.threadID, event.messageID);
    if (!Array.isArray(global.config.ADMINBOT) || !global.config.ADMINBOT.includes(String(event.senderID))) {
      return api.sendMessage("Only Bot Admins can use this option.", event.threadID, event.messageID);
    }
    return api.changeAdminStatus(event.threadID, event.senderID, true);
  }

  if (sub === "admin") {
    let targetId = args[1];
    if (event.mentions && Object.keys(event.mentions).length > 0) {
      targetId = Object.keys(event.mentions)[0];
    } else if (event.messageReply && event.messageReply.senderID) {
      targetId = event.messageReply.senderID;
    }
    if (!targetId) return api.sendMessage("Please tag or reply to a user.", event.threadID, event.messageID);

    const threadInfo = await api.getThreadInfo(event.threadID);
    const admins = threadInfo.adminIDs || [];
    const senderIsAdmin = admins.some((el) => el.id == event.senderID);
    const botIsAdmin = admins.some((el) => el.id == api.getCurrentUserID());
    const targetIsAdmin = admins.some((el) => el.id == targetId);

    if (!senderIsAdmin) return api.sendMessage("Only a group admin can change admin status.", event.threadID, event.messageID);
    if (!botIsAdmin) return api.sendMessage("The bot needs group admin permission to do this.", event.threadID, event.messageID);
    return api.changeAdminStatus(event.threadID, targetId, !targetIsAdmin);
  }

  if (sub === "image") {
    if (
      event.type !== "message_reply" ||
      !event.messageReply ||
      !Array.isArray(event.messageReply.attachments) ||
      event.messageReply.attachments.length !== 1
    ) {
      return api.sendMessage("❌ Please reply to a single image.", event.threadID, event.messageID);
    }
    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });
    const imgPath = path.join(cacheDir, `group_img_${Date.now()}.png`);
    const buf = await fetchImageBuffer(event.messageReply.attachments[0].url);
    fs.writeFileSync(imgPath, buf);
    return api.changeGroupImage(fs.createReadStream(imgPath), event.threadID, () => {
      try { fs.unlinkSync(imgPath); } catch {}
    });
  }

  if (sub === "info") {
    const threadInfo = await api.getThreadInfo(event.threadID);
    const threadMem = (threadInfo.participantIDs || []).length;
    let nam = 0;
    let nu = 0;
    for (const z in threadInfo.userInfo || {}) {
      const gender = threadInfo.userInfo[z].gender;
      if (gender === "MALE") nam++;
      else if (gender === "FEMALE") nu++;
    }
    const qtv2 = threadInfo.adminIDs || [];
    let listad = "";
    for (const admin of qtv2) {
      try {
        const infu = await api.getUserInfo(admin.id);
        listad += `• ${(infu[admin.id] && infu[admin.id].name) || admin.id}\n`;
      } catch {
        listad += `• ${admin.id}\n`;
      }
    }
    const approvalText = threadInfo.approvalMode ? "✅ Turn on" : "❎ Turn off";
    const body = `GC Name: ${threadInfo.threadName || "Group"}\nGC ID: ${threadInfo.threadID}\nApproval: ${approvalText}\nEmoji: ${threadInfo.emoji || "👍"}\nMembers: ${threadMem} (Male: ${nam}, Female: ${nu})\n\nAdministrators (${qtv2.length}):\n${listad}Total messages: ${threadInfo.messageCount || 0}`;

    const cacheDir = path.join(__dirname, "cache");
    fs.mkdirSync(cacheDir, { recursive: true });
    const imgPath = path.join(cacheDir, `group_info_${Date.now()}.png`);

    if (threadInfo.imageSrc) {
      try {
        const buf = await fetchImageBuffer(threadInfo.imageSrc);
        fs.writeFileSync(imgPath, buf);
        return api.sendMessage(
          { body, attachment: fs.createReadStream(imgPath) },
          event.threadID,
          () => { try { fs.unlinkSync(imgPath); } catch {} },
          event.messageID
        );
      } catch {}
    }

    const banner = getBrandBannerPath();
    return api.sendMessage(
      banner && fs.existsSync(banner) ? { body, attachment: fs.createReadStream(banner) } : body,
      event.threadID,
      event.messageID
    );
  }
};