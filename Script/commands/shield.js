const { getStore } = require("../../utils/store");
const { scoreModerationSafety } = require("../../utils/gemini");

const URL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+|(?:[a-z0-9-]+\.)+(?:com|net|org|xyz|top|tk|ml|ga|cf|io|me|gg|info|biz)(?:\/[^\s]*)?)/gi;
const TOXIC_PATTERNS = [
  /free\s*nitro/i,
  /claim\s*your\s*prize/i,
  /bit\.ly\/|tinyurl\.com\//i
];

function extractDomains(text) {
  const matches = String(text || "").match(URL_REGEX) || [];
  const domains = [];
  for (const raw of matches) {
    try {
      const urlStr = raw.startsWith("http") ? raw : `https://${raw}`;
      const u = new URL(urlStr);
      domains.push(u.hostname.replace(/^www\./, "").toLowerCase());
    } catch {
      // ignore invalid host
    }
  }
  return domains;
}

module.exports.config = {
  name: "shield",
  version: "1.0.0",
  hasPermssion: 1,
  credits: "Al Mamun khan",
  description: "Group anti-link, scam shield, AI safety moderation & warning tracker",
  commandCategory: "Moderation",
  usages: "[status | on/off | antilink on/off | ai on/off | allow <domain> | warnlimit <n> | pardon @mention]",
  cooldowns: 3
};

module.exports.handleEvent = async function ({ api, event, Users }) {
  const { threadID, senderID, body, messageID, isGroup } = event;
  if (!isGroup || !body || !threadID || !senderID) return;
  if (api && typeof api.getCurrentUserID === "function" && String(senderID) === String(api.getCurrentUserID())) return;

  const adminList = (global.config?.ADMINBOT || []).map(String);
  if (adminList.includes(String(senderID))) return;

  const store = getStore();
  const cfg = store.getThreadConfig(threadID);
  const shield = cfg.shield || {};
  if (!shield.enabled) return;

  let flaggedReason = null;

  if (shield.antiLink) {
    const domains = extractDomains(body);
    const whitelist = Array.isArray(shield.linkWhitelist) ? shield.linkWhitelist.map((d) => d.toLowerCase()) : [];
    const blocked = domains.find((d) => !whitelist.some((w) => d === w || d.endsWith(`.${w}`)));
    if (blocked) {
      flaggedReason = {
        bn: `অনুমতিবিহীন লিংক শেয়ার করা হয়েছে (${blocked})`,
        en: `Unauthorized link shared (${blocked})`
      };
    }
  }

  if (!flaggedReason && TOXIC_PATTERNS.some((re) => re.test(body))) {
    flaggedReason = {
      bn: "সন্দেহজনক স্প্যাম/ফিশিং লিংক শনাক্ত হয়েছে",
      en: "Suspicious spam/phishing link detected"
    };
  }

  if (!flaggedReason && shield.aiModeration && body.length >= 12 && process.env.GEMINI_API_KEY) {
    try {
      const verdict = await scoreModerationSafety({ text: body });
      if (verdict && verdict.flagged && (verdict.severity === "high" || verdict.severity === "medium")) {
        flaggedReason = {
          bn: verdict.reasonBn || "গ্রুপ নিরাপত্তা নীতিমালা লঙ্ঘন",
          en: verdict.reasonEn || "Group safety policy violation"
        };
      }
    } catch {
      // Skip AI check if rate limited
    }
  }

  if (!flaggedReason) return;

  let userName = String(senderID);
  try {
    if (Users && typeof Users.getNameUser === "function") {
      userName = await Users.getNameUser(senderID);
    }
  } catch {
    // fallback to UID
  }

  const warnState = store.addWarning(threadID, senderID, flaggedReason.en);
  const maxWarnings = Number(shield.maxWarnings || 3);

  if (warnState.count >= maxWarnings) {
    api.sendMessage(
      `🛡️ শিল্ড সতর্কতা (${warnState.count}/${maxWarnings}): ${userName}\nকারণ: ${flaggedReason.bn}\nসর্বোচ্চ সতর্কতা পূর্ণ হওয়ায় গ্রুপ থেকে রিমুভ করার চেষ্টা করা হচ্ছে।\n(Max warnings reached: ${flaggedReason.en})`,
      threadID,
      () => {
        if (typeof api.removeUserFromGroup === "function") {
          api.removeUserFromGroup(senderID, threadID, () => {});
        }
      },
      messageID
    );
    store.clearWarnings(threadID, senderID);
  } else {
    api.sendMessage(
      `⚠️ শিল্ড সতর্কতা [${warnState.count}/${maxWarnings}] — ${userName}\nকারণ: ${flaggedReason.bn}\n(${flaggedReason.en})`,
      threadID,
      messageID
    );
  }
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, mentions } = event;
  const store = getStore();
  const cfg = store.getThreadConfig(threadID);
  const sub = (args[0] || "status").toLowerCase();

  if (sub === "on" || sub === "off") {
    const next = store.updateThreadConfig(threadID, { shield: { enabled: sub === "on" } });
    return api.sendMessage(
      `🛡️ গ্রুপ শিল্ড এখন ${next.shield.enabled ? "চালু (ON)" : "বন্ধ (OFF)"}।\n(Group Shield is now ${next.shield.enabled ? "ON" : "OFF"}.)`,
      threadID,
      messageID
    );
  }

  if (sub === "antilink") {
    const mode = (args[1] || "").toLowerCase();
    if (!["on", "off"].includes(mode)) {
      return api.sendMessage("ব্যবহার: /shield antilink on | off", threadID, messageID);
    }
    store.updateThreadConfig(threadID, { shield: { enabled: true, antiLink: mode === "on" } });
    return api.sendMessage(
      `🔗 অ্যান্টি-লিংক ফিল্টার ${mode === "on" ? "চালু" : "বন্ধ"} করা হয়েছে।\n(Anti-link is now ${mode.toUpperCase()}.)`,
      threadID,
      messageID
    );
  }

  if (sub === "ai") {
    const mode = (args[1] || "").toLowerCase();
    if (!["on", "off"].includes(mode)) {
      return api.sendMessage("ব্যবহার: /shield ai on | off", threadID, messageID);
    }
    store.updateThreadConfig(threadID, { shield: { enabled: true, aiModeration: mode === "on" } });
    return api.sendMessage(
      `🧠 AI মডারেশন ${mode === "on" ? "চালু" : "বন্ধ"} করা হয়েছে।\n(AI safety moderation is now ${mode.toUpperCase()}.)`,
      threadID,
      messageID
    );
  }

  if (sub === "allow" && args[1]) {
    const domain = args[1].replace(/^https?:\/\//i, "").replace(/^www\./i, "").split("/")[0].toLowerCase();
    const list = new Set(cfg.shield.linkWhitelist || []);
    list.add(domain);
    store.updateThreadConfig(threadID, { shield: { linkWhitelist: Array.from(list) } });
    return api.sendMessage(
      `✅ ডোমেইন হোয়াইটলিস্টে যোগ হয়েছে: ${domain}\n(Added ${domain} to link whitelist.)`,
      threadID,
      messageID
    );
  }

  if (sub === "warnlimit" && args[1]) {
    const limit = Math.max(1, Math.min(10, Number(args[1]) || 3));
    store.updateThreadConfig(threadID, { shield: { maxWarnings: limit } });
    return api.sendMessage(
      `⚖️ সর্বোচ্চ ওয়ার্নিং সীমা সেট হয়েছে: ${limit}\n(Max warning threshold set to ${limit}.)`,
      threadID,
      messageID
    );
  }

  if (sub === "pardon") {
    const targetID = Object.keys(mentions || {})[0] || args[1];
    if (!targetID) {
      return api.sendMessage("ব্যবহার: /shield pardon @user", threadID, messageID);
    }
    store.clearWarnings(threadID, targetID);
    return api.sendMessage(
      `✅ ইউজার ${targetID}-এর সকল ওয়ার্নিং মুছে ফেলা হয়েছে।\n(Cleared warnings for ${targetID}.)`,
      threadID,
      messageID
    );
  }

  const s = cfg.shield;
  const warnings = store.listThreadWarnings(threadID);
  return api.sendMessage(
    `🛡️ গ্রুপ শিল্ড স্ট্যাটাস (Group Shield Status)\n• Shield: ${s.enabled ? "ON" : "OFF"}\n• Anti-Link: ${s.antiLink ? "ON" : "OFF"}\n• AI Moderation: ${s.aiModeration ? "ON" : "OFF"}\n• Warn Limit: ${s.maxWarnings}\n• Active Warnings: ${warnings.length}\n• Whitelist: ${(s.linkWhitelist || []).join(", ")}\n\nCommands: /shield on|off | antilink on|off | ai on|off | allow <domain> | warnlimit <n> | pardon @user`,
    threadID,
    messageID
  );
};
