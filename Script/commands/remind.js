const { getStore } = require("../../utils/store");
const { getDailyPrayerTimings } = require("../../utils/scheduler");

function parseDelayMs(token) {
  const m = String(token || "").trim().match(/^(\d+)\s*(m|min|h|hr|d)$/i);
  if (!m) return null;
  const num = Number(m[1]);
  const unit = m[2].toLowerCase();
  if (unit.startsWith("m")) return num * 60 * 1000;
  if (unit.startsWith("h")) return num * 60 * 60 * 1000;
  if (unit === "d") return num * 24 * 60 * 60 * 1000;
  return null;
}

module.exports.config = {
  name: "remind",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Schedule one-shot reminders, daily announcements, or prayer time alerts",
  commandCategory: "Utility",
  usages: "[in 30m <msg> | daily HH:MM <msg> | prayer [city] | list | delete <id>]",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, args, permssion }) {
  const { threadID, messageID, senderID } = event;
  const store = getStore();
  const sub = (args[0] || "list").toLowerCase();

  if (sub === "list") {
    const jobs = store.listSchedules(threadID);
    if (jobs.length === 0) {
      return api.sendMessage(
        "📅 এই গ্রুপে কোনো রিমাইন্ডার সেট করা নেই।\nউদাহরণ: `/remind in 30m মিটিং শুরু` বা `/remind daily 08:00 সুপ্রভাত`\n(No active reminders. Try /remind in 30m <msg> or /remind prayer Dhaka)",
        threadID,
        messageID
      );
    }
    const lines = jobs.map((j, idx) => {
      const when = j.type === "once" ? `once @ ${j.runAt}` : j.type === "prayer" ? `prayer (${j.city})` : `cron (${j.cronExpr})`;
      return `${idx + 1}. [${j.id}] ${j.title} — ${when} (${j.enabled ? "ON" : "OFF"})`;
    });
    return api.sendMessage(`📅 গ্রুপ শিডিউল তালিকা (Schedules):\n\n${lines.join("\n")}`, threadID, messageID);
  }

  if (sub === "delete" || sub === "del") {
    const id = args[1];
    if (!id) return api.sendMessage("ব্যবহার: /remind delete <id>", threadID, messageID);
    const removed = store.deleteSchedule(id);
    return api.sendMessage(
      removed
        ? `🗑️ শিডিউল [${id}] মুছে ফেলা হয়েছে।\n(Deleted schedule ${id}.)`
        : `⚠️ [${id}] খুঁজে পাওয়া যায়নি।`,
      threadID,
      messageID
    );
  }

  if (sub === "in") {
    const delayMs = parseDelayMs(args[1]);
    const text = args.slice(2).join(" ").trim();
    if (!delayMs || !text) {
      return api.sendMessage(
        "ব্যবহার: `/remind in 15m মিটিং শুরু হবে`\n(Usage: /remind in 15m|2h|1d <message>)",
        threadID,
        messageID
      );
    }
    const runAt = new Date(Date.now() + delayMs).toISOString();
    const job = store.addSchedule({
      threadID,
      title: text.slice(0, 40),
      type: "once",
      runAt,
      messageBn: text,
      messageEn: text,
      createdBy: senderID
    });
    return api.sendMessage(
      `⏰ রিমাইন্ডার সেভ হয়েছে [${job.id}] (${args[1]} পর): ${text}\n(Reminder saved!)`,
      threadID,
      messageID
    );
  }

  if (sub === "daily") {
    if (permssion < 1) {
      return api.sendMessage("⚠️ দৈনিক শিডিউল তৈরি করতে গ্রুপ অ্যাডমিন হতে হবে। (Group admin required.)", threadID, messageID);
    }
    const timeMatch = String(args[1] || "").match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
    const text = args.slice(2).join(" ").trim();
    if (!timeMatch || !text) {
      return api.sendMessage(
        "ব্যবহার: `/remind daily 08:30 সুপ্রভাত সবাইকে!`\n(Usage: /remind daily HH:MM <message> in Asia/Dhaka time)",
        threadID,
        messageID
      );
    }
    const cronExpr = `${Number(timeMatch[2])} ${Number(timeMatch[1])} * * *`;
    const job = store.addSchedule({
      threadID,
      title: text.slice(0, 40),
      type: "cron",
      cronExpr,
      messageBn: text,
      messageEn: text,
      createdBy: senderID
    });
    return api.sendMessage(
      `🔁 দৈনিক রিমাইন্ডার সেভ হয়েছে [${job.id}] প্রতিদিন ${args[1]} (ঢাকা সময়)।\n(Daily schedule saved!)`,
      threadID,
      messageID
    );
  }

  if (sub === "prayer") {
    if (permssion < 1) {
      return api.sendMessage("⚠️ নামাজের অ্যালার্ট চালু করতে গ্রুপ অ্যাডমিন হতে হবে। (Group admin required.)", threadID, messageID);
    }
    const city = args[1] || "Dhaka";
    const timings = await getDailyPrayerTimings(city);
    const job = store.addSchedule({
      threadID,
      title: `Prayer Alert (${city})`,
      type: "prayer",
      city,
      messageBn: "নামাজের সময় হয়েছে! আসুন নামাজ আদায় করি।",
      messageEn: "It is time for prayer.",
      createdBy: senderID
    });
    const preview = timings
      ? `\nআজকের সময়সূচী (${city}): Fajr ${timings.Fajr} · Dhuhr ${timings.Dhuhr} · Asr ${timings.Asr} · Maghrib ${timings.Maghrib} · Isha ${timings.Isha}`
      : "";
    return api.sendMessage(
      `🕌 নামাজের অটো-অ্যালার্ট চালু হয়েছে [${job.id}] (${city})${preview}`,
      threadID,
      messageID
    );
  }

  return api.sendMessage(
    "ব্যবহার: /remind list | in 30m <msg> | daily HH:MM <msg> | prayer [city] | delete <id>",
    threadID,
    messageID
  );
};
