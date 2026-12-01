const fs = require("fs");
const path = require("path");
const { getStore, todayKey } = require("./store");
const {
  SHOP_CATALOG,
  SHIFT_JOBS,
  getWallet,
  addWallet,
  getLevelInfo,
  makeProgressBar,
  renderXpCardPng,
  claimDailyStreak
} = require("./offlineEconomy");

async function runEcoCommand(cmd, { api, event, args, Users, Currencies }) {
  const { threadID, messageID, senderID } = event;
  const store = getStore();
  const senderName = (Users && typeof Users.getNameUser === "function")
    ? await Users.getNameUser(senderID).catch(() => `User ${String(senderID).slice(-4)}`)
    : `User ${String(senderID).slice(-4)}`;

  switch (cmd) {
    case "streak": {
      const res = claimDailyStreak(senderID);
      if (!res.ok) {
        return api.sendMessage(`⏳ আজকের ডেইলি স্ট্রিক ইতিমধ্যেই নেওয়া হয়েছে! বর্তমান স্ট্রিক: ${res.streak} দিন।`, threadID, messageID);
      }
      const bal = await addWallet(Currencies, senderID, res.reward);
      return api.sendMessage(
        `🔥 ডেইলি চেক-ইন সফল!\n• স্ট্রিক: ${res.streak} দিন\n• পুরস্কার: +${res.reward} কয়েন ও +40 XP\n• নতুন ব্যালেন্স: ${bal} কয়েন`,
        threadID,
        messageID
      );
    }

    case "weekly": {
      const prof = store.getOfflineProfile(senderID);
      const weekMs = 7 * 86400000;
      const elapsed = Date.now() - Number(prof.lastWeeklyAt || 0);
      if (elapsed < weekMs) {
        const leftHours = Math.ceil((weekMs - elapsed) / 3600000);
        return api.sendMessage(`⏳ সাপ্তাহিক চেস্ট পেতে আরও ~${leftHours} ঘণ্টা অপেক্ষা করো।`, threadID, messageID);
      }
      const reward = 1000;
      store.updateOfflineProfile(senderID, (p) => {
        p.lastWeeklyAt = Date.now();
        p.xp = Number(p.xp || 0) + 100;
        return p;
      });
      const bal = await addWallet(Currencies, senderID, reward);
      return api.sendMessage(`🎁 সাপ্তাহিক বোনাস চেস্ট খোলা হয়েছে!\n• +${reward} কয়েন ও +100 XP\n• ব্যালেন্স: ${bal} কয়েন`, threadID, messageID);
    }

    case "shift": {
      const pick = SHIFT_JOBS[Math.floor(Math.random() * SHIFT_JOBS.length)];
      const earn = pick.min + Math.floor(Math.random() * (pick.max - pick.min + 1));
      store.updateOfflineProfile(senderID, (p) => {
        p.xp = Number(p.xp || 0) + 25;
        if (!p.achievements.includes("First Shift")) p.achievements.push("First Shift");
        return p;
      });
      const bal = await addWallet(Currencies, senderID, earn);
      return api.sendMessage(
        `💼 ${senderName} (${pick.job} / ${pick.bn}) হিসেবে কাজ করে +${earn} কয়েন ও +25 XP আয় করেছে!\n• ওয়ালেট: ${bal} কয়েন`,
        threadID,
        messageID
      );
    }

    case "bank": {
      const wallet = await getWallet(Currencies, senderID);
      const prof = store.getOfflineProfile(senderID);
      return api.sendMessage(
        `🏦 ${senderName}-এর আর্থিক হিসাব:\n• হাতে নগদ (Wallet): ${wallet} কয়েন\n• ব্যাংক ভল্ট (Bank): ${prof.bank} কয়েন\n• মোট সম্পদ (Net Worth): ${wallet + prof.bank} কয়েন`,
        threadID,
        messageID
      );
    }

    case "deposit": {
      const wallet = await getWallet(Currencies, senderID);
      const amt = args[0] === "all" ? wallet : parseInt(args[0], 10);
      if (isNaN(amt) || amt <= 0 || amt > wallet) {
        return api.sendMessage(`🏦 ব্যবহার: /deposit <amount|all> (বর্তমান ওয়ালেট: ${wallet})`, threadID, messageID);
      }
      const newWallet = await addWallet(Currencies, senderID, -amt);
      const prof = store.updateOfflineProfile(senderID, (p) => {
        p.bank = Number(p.bank || 0) + amt;
        return p;
      });
      return api.sendMessage(`✅ ${amt} কয়েন ব্যাংকে জমা হয়েছে!\n• ওয়ালেট: ${newWallet} | ব্যাংক: ${prof.bank}`, threadID, messageID);
    }

    case "withdraw": {
      const prof = store.getOfflineProfile(senderID);
      const amt = args[0] === "all" ? prof.bank : parseInt(args[0], 10);
      if (isNaN(amt) || amt <= 0 || amt > prof.bank) {
        return api.sendMessage(`🏧 ব্যবহার: /withdraw <amount|all> (ব্যাংক ব্যালেন্স: ${prof.bank})`, threadID, messageID);
      }
      store.updateOfflineProfile(senderID, (p) => {
        p.bank = Number(p.bank || 0) - amt;
        return p;
      });
      const newWallet = await addWallet(Currencies, senderID, amt);
      return api.sendMessage(`✅ ${amt} কয়েন ব্যাংক থেকে তোলা হয়েছে!\n• ওয়ালেট: ${newWallet} | ব্যাংক: ${prof.bank - amt}`, threadID, messageID);
    }

    case "paycoins": {
      const targetUid = Object.keys(event.mentions || {})[0];
      const amt = parseInt(args.find((a) => /^\d+$/.test(a)), 10);
      const wallet = await getWallet(Currencies, senderID);
      if (!targetUid || targetUid === senderID || isNaN(amt) || amt <= 0 || amt > wallet) {
        return api.sendMessage(`💸 ব্যবহার: /paycoins @বন্ধু <পরিমাণ> (ওয়ালেট: ${wallet})`, threadID, messageID);
      }
      await addWallet(Currencies, senderID, -amt);
      await addWallet(Currencies, targetUid, amt);
      return api.sendMessage(`✅ ${senderName} সফলভাবে ${amt} কয়েন পাঠিয়েছে!`, threadID, messageID);
    }

    case "richlist": {
      const profiles = store.listOfflineProfiles();
      const rows = await Promise.all(
        profiles.map(async (p) => {
          const w = await getWallet(Currencies, p.uid);
          const name = (Users && typeof Users.getNameUser === "function")
            ? await Users.getNameUser(p.uid).catch(() => `User ${p.uid.slice(-4)}`)
            : `User ${p.uid.slice(-4)}`;
          return { name, total: w + Number(p.bank || 0), level: getLevelInfo(p.xp).level };
        })
      );
      rows.sort((a, b) => b.total - a.total);
      const top = rows.slice(0, 8);
      if (!top.length) return api.sendMessage("📊 এখনো কোনো ইকোনমি রেকর্ড নেই। /streak বা /shift দিয়ে শুরু করো!", threadID, messageID);
      const list = top.map((r, i) => `${i + 1}. ${r.name} — ${r.total} কয়েন (LVL ${r.level})`).join("\n");
      return api.sendMessage(`🏆 শীর্ষ ধনী তালিকা (Rich List):\n\n${list}`, threadID, messageID);
    }

    case "xpcard": {
      const wallet = await getWallet(Currencies, senderID);
      const png = await renderXpCardPng({ uid: senderID, name: senderName, wallet });
      const cacheDir = path.join(process.cwd(), "Script", "commands", "cache");
      fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `xp_${Date.now()}_${senderID}.png`);
      fs.writeFileSync(outPath, png);
      return api.sendMessage(
        { body: `⭐ ${senderName}-এর লেভেল ও XP কার্ড`, attachment: fs.createReadStream(outPath) },
        threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} },
        messageID
      );
    }

    case "rankbar": {
      const prof = store.getOfflineProfile(senderID);
      const lvl = getLevelInfo(prof.xp);
      const bar = makeProgressBar(lvl.progress, 12);
      return api.sendMessage(
        `📈 ${senderName} — Level ${lvl.level}\n[${bar}] ${lvl.progress}% (${lvl.xp}/${lvl.nextThreshold} XP)\n🎮 Wins: ${prof.gamesWon} · 🔥 Streak: ${prof.streak}d`,
        threadID,
        messageID
      );
    }

    case "catalog": {
      const list = SHOP_CATALOG.map((item) => `• [${item.id}] ${item.name} — ${item.price} কয়েন (${item.desc})`).join("\n");
      return api.sendMessage(`🛒 অফলাইন ব্যাজ শপ:\n\n${list}\n\nকিনতে: /buybadge <id>`, threadID, messageID);
    }

    case "buybadge": {
      const id = String(args[0] || "").trim().toLowerCase();
      const item = SHOP_CATALOG.find((x) => x.id === id);
      if (!item) return api.sendMessage("🛒 শপ দেখতে /catalog লিখুন, তারপর /buybadge <id> দিন।", threadID, messageID);
      const prof = store.getOfflineProfile(senderID);
      if (prof.badges.includes(item.name)) return api.sendMessage(`✅ "${item.name}" ব্যাজটি আগেই কেনা আছে!`, threadID, messageID);
      const wallet = await getWallet(Currencies, senderID);
      if (wallet < item.price) return api.sendMessage(`❌ পর্যাপ্ত কয়েন নেই! প্রয়োজন ${item.price}, আছে ${wallet}।`, threadID, messageID);
      await addWallet(Currencies, senderID, -item.price);
      store.updateOfflineProfile(senderID, (p) => {
        if (!p.badges.includes(item.name)) p.badges.push(item.name);
        p.equippedBadge = item.name;
        return p;
      });
      return api.sendMessage(`🎉 অভিনন্দন! "${item.name}" ব্যাজ কেনা ও সেট করা হয়েছে!`, threadID, messageID);
    }

    case "equipbadge": {
      const prof = store.getOfflineProfile(senderID);
      if (!prof.badges.length) return api.sendMessage("🏷️ তোমার কোনো ব্যাজ নেই। /catalog দেখে কিনে নাও!", threadID, messageID);
      const pickName = args.join(" ").trim().toLowerCase();
      const match = pickName ? prof.badges.find((b) => b.toLowerCase().includes(pickName)) : prof.badges[0];
      if (!match) return api.sendMessage(`🏷️ তোমার ব্যাজগুলো: ${prof.badges.join(", ")}`, threadID, messageID);
      store.updateOfflineProfile(senderID, (p) => { p.equippedBadge = match; return p; });
      return api.sendMessage(`✨ প্রোফাইল ব্যাজ আপডেট হয়েছে: ★ ${match}`, threadID, messageID);
    }

    case "giftcoin": {
      const targetUid = Object.keys(event.mentions || {})[0];
      if (!targetUid || targetUid === senderID) return api.sendMessage("🎁 ব্যবহার: /giftcoin @বন্ধু (বিনামূল্যে বন্ধুকে বোনাস কয়েন দাও!)", threadID, messageID);
      const today = todayKey();
      const prof = store.getOfflineProfile(senderID);
      if (prof.lastGiftDay === today) return api.sendMessage("⏳ আজকের ফ্রি গিফট পাঠানো হয়ে গেছে। কাল আবার পাঠাতে পারবে!", threadID, messageID);
      store.updateOfflineProfile(senderID, (p) => { p.lastGiftDay = today; p.xp = Number(p.xp || 0) + 20; return p; });
      await addWallet(Currencies, targetUid, 120);
      return api.sendMessage(`🎁 ${senderName} বন্ধুকে ১২০ কয়েন ফ্রি উপহার দিয়েছে! (+20 XP)`, threadID, messageID);
    }

    case "petcare": {
      const action = (args[0] || "status").toLowerCase();
      const prof = store.updateOfflineProfile(senderID, (p) => {
        if (!p.pet) p.pet = { name: "Buddy", hunger: 80, mood: 80, level: 1 };
        if (action === "feed") {
          p.pet.hunger = Math.min(100, (p.pet.hunger || 60) + 20);
          p.xp = Number(p.xp || 0) + 10;
        } else if (action === "play") {
          p.pet.mood = Math.min(100, (p.pet.mood || 60) + 20);
          p.pet.hunger = Math.max(10, (p.pet.hunger || 80) - 10);
          p.xp = Number(p.xp || 0) + 15;
        } else if (action === "rename" && args[1]) {
          p.pet.name = args.slice(1).join(" ").slice(0, 20);
        }
        p.pet.level = Math.max(1, Math.floor(Number(p.xp || 0) / 100) + 1);
        return p;
      });
      return api.sendMessage(
        `🐾 ভার্চুয়াল পোষা প্রাণী (${prof.pet.name}):\n• Level: ${prof.pet.level} · Mood: ${prof.pet.mood}% · Hunger: ${prof.pet.hunger}%\n(কমান্ড: /petcare feed | play | rename <name>)`,
        threadID,
        messageID
      );
    }

    case "scratch": {
      const cost = 50;
      const wallet = await getWallet(Currencies, senderID);
      if (wallet < cost) return api.sendMessage(`🎟️ স্ক্র্যাচ কার্ডের মূল্য ৫০ কয়েন (তোমার আছে ${wallet})।`, threadID, messageID);
      const prizes = [0, 0, 40, 75, 120, 200, 400];
      const win = prizes[Math.floor(Math.random() * prizes.length)];
      const net = win - cost;
      const bal = await addWallet(Currencies, senderID, net);
      return api.sendMessage(
        win > 0
          ? `🎟️ স্ক্র্যাচ করে পেলে ${win} কয়েন! (খরচ ${cost}) 🎉\n• ব্যালেন্স: ${bal} কয়েন`
          : `🎟️ এবার খালি কার্ড! ৫০ কয়েন খরচ হয়েছে। ব্যালেন্স: ${bal} কয়েন`,
        threadID,
        messageID
      );
    }

    case "vault": {
      const prof = store.getOfflineProfile(senderID);
      if (prof.bank <= 0) return api.sendMessage("🏦 ভল্টে কোনো কয়েন নেই! আগে /deposit দিয়ে জমা রাখো।", threadID, messageID);
      const dayMs = 86400000;
      if (Date.now() - Number(prof.lastVaultAt || 0) < dayMs) {
        return api.sendMessage("⏳ আজকের ৫% ভল্ট ইন্টারেস্ট ইতিমধ্যেই নেওয়া হয়েছে!", threadID, messageID);
      }
      const interest = Math.min(2000, Math.max(5, Math.round(prof.bank * 0.05)));
      const updated = store.updateOfflineProfile(senderID, (p) => {
        p.bank = Number(p.bank || 0) + interest;
        p.lastVaultAt = Date.now();
        return p;
      });
      return api.sendMessage(`📈 ভল্ট সুদ/বোনাস +${interest} কয়েন যোগ হয়েছে! নতুন ব্যাংক ব্যালেন্স: ${updated.bank}`, threadID, messageID);
    }

    case "achievements": {
      const prof = store.getOfflineProfile(senderID);
      const list = prof.achievements && prof.achievements.length
        ? prof.achievements.map((a, i) => `${i + 1}. 🏅 ${a}`).join("\n")
        : "এখনো কোনো অ্যাচিভমেন্ট আনলক হয়নি (/shift, /streak বা গেম খেলো!)";
      return api.sendMessage(`🏆 ${senderName}-এর অ্যাচিভমেন্টস:\n\n${list}`, threadID, messageID);
    }

    case "squad": {
      const sub = (args[0] || "").toLowerCase();
      if (sub === "join" || sub === "create") {
        const name = args.slice(1).join(" ").trim().slice(0, 24);
        if (!name) return api.sendMessage("🛡️ ব্যবহার: /squad create <SquadName>", threadID, messageID);
        store.updateOfflineProfile(senderID, (p) => { p.squad = name; return p; });
        return api.sendMessage(`🛡️ তুমি "${name}" স্কোয়াডে যুক্ত হয়েছো!`, threadID, messageID);
      }
      const prof = store.getOfflineProfile(senderID);
      return api.sendMessage(
        prof.squad
          ? `🛡️ বর্তমান স্কোয়াড: ${prof.squad}\nপরিবর্তন করতে: /squad join <Name>`
          : "🛡️ কোনো স্কোয়াডে নেই। যুক্ত হতে: /squad create <Name>",
        threadID,
        messageID
      );
    }

    case "quest": {
      const today = todayKey();
      const prof = store.getOfflineProfile(senderID);
      const claimed = prof.questsDone && prof.questsDone[today];
      const streakDone = prof.lastStreakDay === today;
      const counterDone = prof.tasbih >= 5 || prof.gamesWon >= 1;
      if (args[0] === "claim") {
        if (claimed) return api.sendMessage("✅ আজকের কোয়েস্ট বোনাস আগেই নেওয়া হয়েছে!", threadID, messageID);
        if (!streakDone || !counterDone) {
          return api.sendMessage("📋 কোয়েস্ট সম্পূর্ণ করো: ১) আজকে /streak নাও, ২) ১টি গেম জিতো বা /tasbih করো।", threadID, messageID);
        }
        store.updateOfflineProfile(senderID, (p) => {
          p.questsDone = { ...(p.questsDone || {}), [today]: true };
          p.xp = Number(p.xp || 0) + 60;
          return p;
        });
        const bal = await addWallet(Currencies, senderID, 250);
        return api.sendMessage(`🎯 ডেইলি কোয়েস্ট সম্পন্ন! +২৫০ কয়েন ও +৬০ XP!\n• ব্যালেন্স: ${bal} কয়েন`, threadID, messageID);
      }
      return api.sendMessage(
        `📋 আজকের ডেইলি কোয়েস্ট (${today}):\n` +
        `${streakDone ? "✅" : "⬜"} /streak দিয়ে ডেইলি চেক-ইন করো\n` +
        `${counterDone ? "✅" : "⬜"} /tasbih বা যেকোনো গেম জিতো\n\n` +
        `দুটো সম্পন্ন হলে: /quest claim (পুরস্কার: ২৫০ কয়েন + ৬০ XP)`,
        threadID,
        messageID
      );
    }
  }
}

module.exports = { runEcoCommand };
