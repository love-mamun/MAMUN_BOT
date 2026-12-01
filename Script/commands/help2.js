const { getStore } = require("../../utils/store");
const { scanCommandInventory } = require("../../utils/conflicts");

module.exports.config = {
  name: "help2",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Bilingual categorized command guide and conflict inspector",
  commandCategory: "Utility",
  usages: "[category | command | conflicts]",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const prefix = global.config?.PREFIX || "/";
  const store = getStore();
  const inv = scanCommandInventory();
  const query = args.join(" ").trim().toLowerCase();

  if (query === "conflicts") {
    if (inv.conflicts.length === 0) {
      return api.sendMessage("✅ কোনো প্যাসিভ কমান্ড কনফ্লিক্ট পাওয়া যায়নি।", threadID, messageID);
    }
    const lines = inv.conflicts.slice(0, 8).map(
      (c, i) => `${i + 1}. "${c.keyword}" -> ${c.modules.map((m) => m.file).join(", ")}`
    );
    return api.sendMessage(
      `⚠️ প্যাসিভ ট্রিগার কনফ্লিক্ট (Overlapping Auto-Replies):\n\n${lines.join("\n")}\n\nওয়েব অ্যাডমিন কনসোল থেকে যেকোনো একটি প্যাসিভ লিসেনার বন্ধ করা যাবে।`,
      threadID,
      messageID
    );
  }

  const exact = query ? inv.commands.find((c) => c.name.toLowerCase() === query) : null;
  if (exact) {
    const disabled = store.isCommandDisabled(exact.name);
    return api.sendMessage(
      `📘 কমান্ড তথ্য: ${prefix}${exact.name}\n• ক্যাটাগরি: ${exact.category}\n• বিবরণ: ${exact.description || "N/A"}\n• স্ট্যাটাস: ${disabled ? "Disabled" : "Active"}\n• প্যাসিভ লিসেনার: ${exact.hasPassive ? "Yes" : "No"}`,
      threadID,
      messageID
    );
  }

  const byCat = new Map();
  for (const cmd of inv.commands) {
    if (store.isCommandDisabled(cmd.name)) continue;
    const cat = cmd.category || "General";
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push(cmd.name);
  }

  if (query) {
    const matchedCat = Array.from(byCat.keys()).find((k) => k.toLowerCase().includes(query));
    if (matchedCat) {
      const list = byCat.get(matchedCat).map((n) => `${prefix}${n}`).join(", ");
      return api.sendMessage(`📂 ${matchedCat} (${byCat.get(matchedCat).length}):\n${list}`, threadID, messageID);
    }
  }

  const featured = [
    `${prefix}ai <প্রশ্ন/ছবি> — বাংলা/English Gemini AI`,
    `${prefix}voice — ভয়েস নোট টেক্সট ও TTS অডিও`,
    `${prefix}youtube / ${prefix}video / ${prefix}music — Direct YouTube & AutoDL`,
    `${prefix}tictac / ${prefix}bingo / ${prefix}cricket — Games & Trivia (20)`,
    `${prefix}asmaulhusna / ${prefix}tasbih / ${prefix}qibla — Islamic & Calendar (20)`,
    `${prefix}idcard / ${prefix}cert / ${prefix}xpcard — Canvas & Economy (40)`,
    `${prefix}jsonfmt / ${prefix}bmi / ${prefix}emicalc — Dev & Utilities (20)`
  ].join("\n");

  const catSummary = Array.from(byCat.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 16)
    .map(([cat, names]) => `• ${cat} (${names.length})`)
    .join("\n");

  return api.sendMessage(
    `🌟 MAMUN_BOT কমান্ড গাইড (Bilingual Help)\n\n🔥 ফিচারসমূহ:\n${featured}\n\n📂 ক্যাটাগরি (${inv.commands.length} কমান্ড):\n${catSummary}\n\nবিস্তারিত দেখতে: ${prefix}help2 <category> বা ${prefix}help2 <command>`,
    threadID,
    messageID
  );
};
