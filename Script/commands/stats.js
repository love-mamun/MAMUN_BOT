const { getStore } = require("../../utils/store");

module.exports.config = {
  name: "stats",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Bilingual group activity analytics and economy leaderboard",
  commandCategory: "Utility",
  usages: "[global]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies, Users }) {
  const { threadID, messageID } = event;
  const store = getStore();
  const isGlobal = (args[0] || "").toLowerCase() === "global";
  const summary = store.getAnalyticsSummary(isGlobal ? null : threadID);

  let richTop = "";
  try {
    if (Currencies && typeof Currencies.getAll === "function") {
      const list = await Currencies.getAll(["userID", "money", "exp"]);
      const sorted = (list || [])
        .sort((a, b) => Number(b.money || 0) - Number(a.money || 0))
        .slice(0, 5);
      if (sorted.length > 0) {
        const lines = [];
        for (let i = 0; i < sorted.length; i++) {
          let name = String(sorted[i].userID);
          try {
            if (Users && typeof Users.getNameUser === "function") {
              name = await Users.getNameUser(sorted[i].userID);
            }
          } catch {
            // keep uid
          }
          lines.push(`${i + 1}. ${name} — $${Number(sorted[i].money || 0)} (${Number(sorted[i].exp || 0)} EXP)`);
        }
        richTop = `\n\n💰 সেরা ধনী মেম্বার (Top Economy):\n${lines.join("\n")}`;
      }
    }
  } catch {
    // ignore currency lookup failure
  }

  const topUsersText = summary.topUsers.length
    ? summary.topUsers.slice(0, 5).map((u, i) => `${i + 1}. ${u.name} (${u.count} msgs)`).join("\n")
    : "এখনো যথেষ্ট ডেটা জমা হয়নি (No data yet)";

  const topCmdsText = summary.topCommands.length
    ? summary.topCommands.slice(0, 5).map((c) => `/${c.name}: ${c.count}`).join(" · ")
    : "কোনো কমান্ড ব্যবহৃত হয়নি";

  const msg = [
    `📊 ${isGlobal ? "বট গ্লোবাল অ্যানালিটিক্স" : "গ্রুপ অ্যাক্টিভিটি অ্যানালিটিক্স"} (${summary.today})`,
    `• আজকের মেসেজ (Messages): ${summary.messagesToday}`,
    `• আজকের কমান্ড (Commands): ${summary.commandsToday}`,
    `• সক্রিয় গ্রুপ (Active Threads): ${summary.activeThreadsToday}`,
    `\n🏆 আজকের সক্রিয় মেম্বার (Top Active):\n${topUsersText}`,
    `\n⚡ জনপ্রিয় কমান্ড (Top Commands):\n${topCmdsText}${richTop}`
  ].join("\n");

  return api.sendMessage(msg, threadID, messageID);
};
