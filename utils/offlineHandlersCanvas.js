const fs = require("fs");
const path = require("path");
const { getStore } = require("./store");
const { getWallet, getLevelInfo } = require("./offlineEconomy");
const {
  renderIdCardPng,
  renderWantedPosterPng,
  renderCertificatePng,
  renderBreakingNewsPng,
  renderPolaroidPng,
  renderNowPlayingPng,
  renderTerminalCardPng,
  renderAvatarFramePng,
  renderPollCardPng,
  renderBannerNameplatePng,
  renderPairScoreCardPng,
  renderQuoteBoardCard
} = require("./offlineCanvasCards");

async function resolveTarget(event, Users) {
  const mentions = Object.keys(event.mentions || {});
  const targetUid = mentions[0] || (event.messageReply && event.messageReply.senderID) || event.senderID;
  const senderUid = event.senderID;
  const getName = async (uid) => {
    if (event.mentions && event.mentions[uid]) return event.mentions[uid].replace(/^@/, "");
    if (Users && typeof Users.getNameUser === "function") {
      try {
        return await Users.getNameUser(uid);
      } catch {}
    }
    return `User ${String(uid).slice(-4)}`;
  };
  const [senderName, targetName] = await Promise.all([getName(senderUid), getName(targetUid)]);
  return { senderUid, targetUid, senderName, targetName };
}

function sendCanvasPng(api, event, buf, body, prefix = "card") {
  const cacheDir = path.join(process.cwd(), "Script", "commands", "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `${prefix}_${Date.now()}_${event.senderID}.png`);
  fs.writeFileSync(outPath, buf);
  return api.sendMessage(
    { body, attachment: fs.createReadStream(outPath) },
    event.threadID,
    () => { try { fs.unlinkSync(outPath); } catch {} },
    event.messageID
  );
}

async function runCanvasCommand(cmd, { api, event, args, Users, Currencies }) {
  const text = args.join(" ").trim();
  const { senderUid, targetUid, senderName, targetName } = await resolveTarget(event, Users);

  switch (cmd) {
    case "idcard": {
      const store = getStore();
      const prof = store.getOfflineProfile(targetUid);
      const lvl = getLevelInfo(prof.xp);
      const png = await renderIdCardPng({
        uid: targetUid,
        name: targetName,
        role: prof.equippedBadge || (text || "Verified Member"),
        level: lvl.level
      });
      return sendCanvasPng(api, event, png, `🪪 ${targetName}-এর অফিশিয়াল মেম্বার আইডি কার্ড`, "idcard");
    }

    case "wanted": {
      const png = await renderWantedPosterPng({
        uid: targetUid,
        name: targetName,
        reason: text || "BEING TOO AWESOME"
      });
      return sendCanvasPng(api, event, png, `🤠 ${targetName}-এর ক্লাসিক Wanted পোস্টার`, "wanted");
    }

    case "welcomecard": {
      const png = await renderQuoteBoardCard({
        title: `WELCOME ${targetName.toUpperCase()}`,
        subtitle: "MAMUN_BOT Group Community",
        text: text || "স্বাগতম! আমাদের গ্রুপে তোমাকে আন্তরিক শুভেচ্ছা ও ভালোবাসা।",
        theme: "white",
        uid: targetUid
      });
      return sendCanvasPng(api, event, png, `💐 স্বাগতম ${targetName}!`, "welcome");
    }

    case "certificate": {
      const png = await renderCertificatePng({
        uid: targetUid,
        name: targetName,
        reason: text || "For positive energy and helpfulness in the group"
      });
      return sendCanvasPng(api, event, png, `📜 ${targetName}-এর সম্মাননা সার্টিফিকেট`, "cert");
    }

    case "lovemeter": {
      const score = 50 + (Math.abs(String(senderUid + targetUid).split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % 51);
      const png = await renderPairScoreCardPng({
        uid1: senderUid,
        uid2: targetUid,
        name1: senderName,
        name2: targetName,
        title: `BOND METER: ${score}%`,
        subtitle: "Clean Friendship & Appreciation Meter",
        badge: `${score}%`
      });
      return sendCanvasPng(api, event, png, `💞 ${senderName} & ${targetName}: ${score}% Bond!`, "lovemeter");
    }

    case "friendpass": {
      const png = await renderPairScoreCardPng({
        uid1: senderUid,
        uid2: targetUid,
        name1: senderName,
        name2: targetName,
        title: "BEST FRIENDS PASSPORT",
        subtitle: "Official Group Squad Pass",
        badge: "🤝"
      });
      return sendCanvasPng(api, event, png, `🛂 ${senderName} & ${targetName} ফ্রেন্ডস পাসপোর্ট`, "friendpass");
    }

    case "trophy": {
      const png = await renderCertificatePng({
        uid: targetUid,
        name: targetName,
        award: "GOLD CHAMPION TROPHY",
        reason: text || "Awarded Champion of the Day in MAMUN_BOT"
      });
      return sendCanvasPng(api, event, png, `🏆 অভিনন্দন চ্যাম্পিয়ন ${targetName}!`, "trophy");
    }

    case "quoteposter": {
      const png = await renderQuoteBoardCard({
        title: targetName,
        subtitle: "Quote of the Day",
        text: text || "Small daily progress leads to extraordinary results.",
        theme: "slate",
        uid: targetUid
      });
      return sendCanvasPng(api, event, png, `🖼️ কোট পোস্টার তৈরি হয়েছে!`, "quoteposter");
    }

    case "breakingnews": {
      const png = await renderBreakingNewsPng({
        uid: targetUid,
        author: targetName,
        headline: text || `${targetName} just unlocked a special group achievement!`
      });
      return sendCanvasPng(api, event, png, `📰 ব্রেকিং নিউজ ব্যানার!`, "news");
    }

    case "avatarframe": {
      const png = await renderAvatarFramePng({
        uid: targetUid,
        name: targetName,
        theme: "royal",
        caption: text || "VERIFIED MEMBER"
      });
      return sendCanvasPng(api, event, png, `💠 ${targetName}-এর রয়্যাল অ্যাভাটার ফ্রেম`, "avframe");
    }

    case "retrocard": {
      const png = await renderAvatarFramePng({
        uid: targetUid,
        name: targetName,
        theme: "retro",
        caption: text || "PLAYER 1 READY"
      });
      return sendCanvasPng(api, event, png, `🕹️ ${targetName}-এর রেট্রো আর্কেড কার্ড`, "retro");
    }

    case "polaroid": {
      const png = await renderPolaroidPng({
        uid: targetUid,
        name: targetName,
        caption: text || "Golden Memories ✨"
      });
      return sendCanvasPng(api, event, png, `📸 ${targetName}-এর পোলারয়েড ফটো ফ্রেম`, "polaroid");
    }

    case "nowplaying": {
      const [song, artist] = text.includes("|") ? text.split("|") : [text || "Peaceful Lofi Beat", targetName];
      const png = await renderNowPlayingPng({
        uid: targetUid,
        song: song.trim(),
        artist: (artist || targetName).trim()
      });
      return sendCanvasPng(api, event, png, `🎧 Now Playing Card`, "nowplaying");
    }

    case "termcard": {
      const png = await renderTerminalCardPng({
        code: text || `echo "Assalamu Alaikum from ${senderName}!"`,
        title: `mamun-bot@${senderName.toLowerCase().replace(/\s+/g, "-")}`
      });
      return sendCanvasPng(api, event, png, `💻 টার্মিনাল স্নিপেট কার্ড`, "termcard");
    }

    case "statscard": {
      const store = getStore();
      const prof = store.getOfflineProfile(targetUid);
      const wallet = await getWallet(Currencies, targetUid);
      const lvl = getLevelInfo(prof.xp);
      const png = await renderQuoteBoardCard({
        title: `${targetName} · LVL ${lvl.level}`,
        subtitle: `XP: ${lvl.xp} · Games Won: ${prof.gamesWon} · Streak: ${prof.streak}d`,
        text: `Wallet: ${wallet} coins | Bank: ${prof.bank} coins | Tasbih: ${prof.tasbih}`,
        theme: "slate",
        uid: targetUid
      });
      return sendCanvasPng(api, event, png, `📊 ${targetName}-এর প্রোফাইল স্ট্যাটস কার্ড`, "statscard");
    }

    case "nameplate": {
      const png = await renderBannerNameplatePng({
        uid: targetUid,
        name: text || targetName,
        subtitle: "MAMUN_BOT Custom Nameplate"
      });
      return sendCanvasPng(api, event, png, `✨ কাস্টম নেমপ্লেট ব্যানার`, "nameplate");
    }

    case "eidframe": {
      const png = await renderAvatarFramePng({
        uid: targetUid,
        name: targetName,
        theme: "eid",
        caption: text || "EID MUBARAK 🌙"
      });
      return sendCanvasPng(api, event, png, `🌙 ${targetName}-এর ঈদ ফ্রেম`, "eidframe");
    }

    case "bdaycrown": {
      const png = await renderAvatarFramePng({
        uid: targetUid,
        name: targetName,
        theme: "bday",
        caption: text || "HAPPY BIRTHDAY 🎂"
      });
      return sendCanvasPng(api, event, png, `👑 শুভ জন্মদিন ${targetName}!`, "bdaycrown");
    }

    case "compliment": {
      const compliments = [
        "Your positive attitude makes this group brighter every day!",
        "আপনার সুন্দর ব্যবহার ও সহায়তা সবার জন্য অনুপ্রেরণা!",
        "Creative mind, kind heart, and unstoppable energy!"
      ];
      const msg = text || compliments[Math.floor(Math.random() * compliments.length)];
      const png = await renderQuoteBoardCard({
        title: `FOR ${targetName.toUpperCase()}`,
        subtitle: "Positive Vibes Card",
        text: msg,
        theme: "board",
        uid: targetUid
      });
      return sendCanvasPng(api, event, png, `🌟 ${targetName}-এর জন্য শুভকামনা কার্ড`, "compliment");
    }

    case "pollcard": {
      const parts = text ? text.split("|").map((s) => s.trim()).filter(Boolean) : [];
      const question = parts[0] || "Favorite Feature in MAMUN_BOT?";
      const options = parts.slice(1).map((raw) => {
        const [lbl, cnt] = raw.split(":");
        return { label: (lbl || raw).trim(), count: parseInt(cnt, 10) || 10 };
      });
      const png = await renderPollCardPng({ question, options });
      return sendCanvasPng(api, event, png, `📊 গ্রাফিক পোল কার্ড (ব্যবহার: /pollcard প্রশ্ন | অপশন১:৫০ | অপশন২:৩০)`, "pollcard");
    }
  }
}

module.exports = { runCanvasCommand };
