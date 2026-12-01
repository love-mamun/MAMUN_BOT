const fs = require("fs");
const path = require("path");
const {
  ASMA_UL_HUSNA,
  SUNNAH_REMINDERS,
  QURAN_QUOTES,
  CITY_COORDS,
  getHijriDateString,
  calculateZakat,
  calculateQiblaBearing,
  incrementCounter,
  renderEidCardPng
} = require("./offlineIslamic");
const { renderQuoteBoardCard } = require("./canvasTemplates");

async function sendPngCard(api, event, buf, body, tag = "islamic") {
  const cacheDir = path.join(process.cwd(), "Script", "commands", "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `${tag}_${Date.now()}_${event.senderID}.png`);
  fs.writeFileSync(outPath, buf);
  return api.sendMessage(
    { body, attachment: fs.createReadStream(outPath) },
    event.threadID,
    () => { try { fs.unlinkSync(outPath); } catch {} },
    event.messageID
  );
}

async function runIslamicCommand(cmd, { api, event, args, Users }) {
  const { threadID, messageID, senderID } = event;
  const senderName = (Users && typeof Users.getNameUser === "function")
    ? await Users.getNameUser(senderID).catch(() => "Believer")
    : "Believer";

  switch (cmd) {
    case "asmaulhusna": {
      const idxArg = parseInt(args[0], 10);
      const item = !isNaN(idxArg) && idxArg >= 1 && idxArg <= ASMA_UL_HUSNA.length
        ? ASMA_UL_HUSNA[idxArg - 1]
        : ASMA_UL_HUSNA[Math.floor(Math.random() * ASMA_UL_HUSNA.length)];
      return api.sendMessage(
        `🕌 আল্লাহর সুন্দর নাম (Asma-ul-Husna):\n\n${item[0]} — ${item[1]}\n• বাংলা: ${item[2]}\n• English: ${item[3]}`,
        threadID,
        messageID
      );
    }

    case "sunnah": {
      const s = SUNNAH_REMINDERS[Math.floor(Math.random() * SUNNAH_REMINDERS.length)];
      return api.sendMessage(`🌿 আজকের সুন্নত:\n• বাংলা: ${s.bn}\n• English: ${s.en}`, threadID, messageID);
    }

    case "adhkar": {
      return api.sendMessage(
        "📿 সকাল ও সন্ধ্যার যিকির (Morning & Evening Adhkar):\n\n" +
        "১. سُبْحَانَ اللَّهِ وَبِحَمْدِهِ (সুবহানাল্লাহি ওয়া বিহামদিহি) — ১০০ বার\n" +
        "২. أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ (আস্তাগফিরুল্লাহা ওয়া আতূবু ইলাইহি) — ১০০ বার\n" +
        "৩. আয়াতুল কুরসি ও ৩ কুল (সকাল-সন্ধ্যা ৩ বার)\n" +
        "৪. اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
        threadID,
        messageID
      );
    }

    case "sleepdua": {
      return api.sendMessage(
        "🌙 ঘুমানোর ও জাগার দোয়া (Sleep & Wake Duas):\n\n" +
        "• ঘুমানোর আগে: اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا\n  (হে আল্লাহ! আপনার নামেই মৃত্যুবরণ করি ও জীবিত হই।)\n" +
        "• ঘুম থেকে উঠে: الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ\n  (সকল প্রশংসা আল্লাহর, যিনি মৃত্যুর পর আমাদের জীবিত করেছেন।)",
        threadID,
        messageID
      );
    }

    case "traveldua": {
      return api.sendMessage(
        "✈️ সফরের দোয়া (Travel Dua):\n\n" +
        "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنقَلِبُونَ\n\n" +
        "বাংলা অর্থ: পবিত্র সেই সত্তা, যিনি এ বাহনকে আমাদের অধীন করে দিয়েছেন; এবং নিশ্চয়ই আমরা আমাদের রবের কাছে ফিরে যাবো।",
        threadID,
        messageID
      );
    }

    case "studydua": {
      return api.sendMessage(
        "📖 পড়াশোনা ও জ্ঞান বৃদ্ধির দোয়া (Study Dua):\n\n" +
        "رَبِّ زِدْنِي عِلْمًا (Rabbi Zidni Ilma)\n" +
        "• বাংলা: হে আমার প্রতিপালক! আমার জ্ঞান বৃদ্ধি করে দিন।\n\n" +
        "রব্বিশরাহলি সদরি ওয়া ইয়াসসিরলি আমরি (Surah Ta-Ha 20:25-28)",
        threadID,
        messageID
      );
    }

    case "eatingdua": {
      return api.sendMessage(
        "🍽️ খাওয়ার শুরু ও শেষের দোয়া:\n\n" +
        "• শুরুতে: بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ (ভুলে গেলে: بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ)\n" +
        "• শেষে: الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ",
        threadID,
        messageID
      );
    }

    case "masjiddua": {
      return api.sendMessage(
        "🕌 মসজিদে প্রবেশ ও বের হওয়ার দোয়া:\n\n" +
        "• প্রবেশ (ডান পা): اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ (হে আল্লাহ! আপনার রহমতের দরজা আমার জন্য খুলে দিন)\n" +
        "• বের (বাম পা): اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ (হে আল্লাহ! আমি আপনার অনুগ্রহ প্রার্থনা করছি)",
        threadID,
        messageID
      );
    }

    case "tasbih": {
      const step = Math.min(100, Math.max(1, parseInt(args[0], 10) || 1));
      const prof = incrementCounter(senderID, "tasbih", step);
      return api.sendMessage(
        `📿 ${senderName}-এর ডিজিটাল তাসবিহ (+${step}):\nসর্বমোট গণনা (Total): ${prof.tasbih} বার\n\nসুবহানাল্লাহ · আলহামদুলিল্লাহ · আল্লাহু আকবর`,
        threadID,
        messageID
      );
    }

    case "hijri": {
      const targetDate = args[0] && /^\d{4}-\d{2}-\d{2}$/.test(args[0]) ? new Date(`${args[0]}T12:00:00Z`) : new Date();
      const d = getHijriDateString(isNaN(targetDate.getTime()) ? new Date() : targetDate);
      return api.sendMessage(
        `📅 ইসলামিক ও ইংরেজি তারিখ (Hijri Calendar):\n• হিজরি (Hijri): ${d.hijri}\n• ইংরেজি (Gregorian): ${d.gregorian}`,
        threadID,
        messageID
      );
    }

    case "zakat": {
      const wealth = parseFloat(args[0]);
      const nisab = args[1] ? parseFloat(args[1]) : 85000;
      if (isNaN(wealth) || wealth < 0) {
        return api.sendMessage("💰 ব্যবহার: /zakat <মোট_সম্পদ> [নিসাব_পরিমাণ]\nউদাহরণ: /zakat 250000 85000", threadID, messageID);
      }
      const z = calculateZakat(wealth, nisab);
      return api.sendMessage(
        `🕌 যাকাত হিসাব (2.5% Zakat Calculator):\n• মোট নেট সম্পদ: ${z.net}\n• নিসাব সীমা: ${z.nisab}\n• অবস্থা: ${z.eligible ? "✅ যাকাত ফরজ হয়েছে" : "ℹ️ নিসাবের নিচে (ফরজ নয়)"}\n• প্রদেয় যাকাত (2.5%): ${z.zakatDue}`,
        threadID,
        messageID
      );
    }

    case "ramadan": {
      return api.sendMessage(
        "🌙 রমজান ও রোজার নিয়ত-দোয়া (Ramadan Guide):\n\n" +
        "• সেহরির পর রোজার নিয়ত: نَوَيْتُ اَنْ اَصُوْمَ غَدًا مِّنْ شَهْرِ رَمَضَانَ...\n" +
        "• ইফতারের দোয়া: ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ\n" +
        "• ইফতার: সময় হওয়া মাত্রই দেরি না করে খেজুর ও পানি দিয়ে ইফতার করা সুন্নত।",
        threadID,
        messageID
      );
    }

    case "jummah": {
      return api.sendMessage(
        "🕌 পবিত্র জুমার দিনের সুন্নত চেকলিস্ট (Friday Checklist):\n" +
        "☑ গোসল করা ও পরিষ্কার পোশাক পরা\n" +
        "☑ সুগন্ধি (আতর) ব্যবহার ও মিসওয়াক করা\n" +
        "☑ সূরা আল-কাহফ তিলাওয়াত করা\n" +
        "☑ বেশি বেশি দরুদ শরিফ পাঠ করা\n" +
        "☑ খুতবার আগে আগে মসজিদে উপস্থিত হওয়া\n" +
        "☑ আসরের পর দোয়া কবুলের মুহূর্তে দোয়া করা",
        threadID,
        messageID
      );
    }

    case "salahguide": {
      return api.sendMessage(
        "🕌 ৫ ওয়াক্ত নামাজের রাকাত তালিকা (Daily Salah Rakaat):\n\n" +
        "• ফজর (Fajr): ২ সুন্নত + ২ ফরজ (৪)\n" +
        "• যোহর (Dhuhr): ৪ সুন্নত + ৪ ফরজ + ২ সুন্নত + ২ নফল (১২)\n" +
        "• আসর (Asr): ৪ সুন্নত (গায়রে মুয়াক্কাদা) + ৪ ফরজ\n" +
        "• মাগরিব (Maghrib): ৩ ফরজ + ২ সুন্নত + ২ নফল (৭)\n" +
        "• এশা (Isha): ৪ সুন্নত + ৪ ফরজ + ২ সুন্নত + ৩ বিতর",
        threadID,
        messageID
      );
    }

    case "wuduguide": {
      return api.sendMessage(
        "💧 ওজুর ফরজ ও ধারাবাহিক নিয়ম (Wudu Guide):\n\n" +
        "• ওজুর ৪টি ফরজ:\n" +
        "১. সমস্ত মুখমণ্ডল ধৌত করা\n" +
        "২. উভয় হাত কনুইসহ ধৌত করা\n" +
        "৩. মাথার এক-চতুর্থাংশ মাসেহ করা\n" +
        "৪. উভয় পা টাখনুসহ ধৌত করা\n\n" +
        "• ওজু শেষে: أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ...",
        threadID,
        messageID
      );
    }

    case "quranquote": {
      const q = QURAN_QUOTES[Math.floor(Math.random() * QURAN_QUOTES.length)];
      const card = await renderQuoteBoardCard({
        title: "QURAN REFLECTION",
        subtitle: q.ref,
        text: `${q.en}`,
        theme: "board"
      });
      return sendPngCard(
        api,
        event,
        card,
        `📖 ${q.ref}\n${q.ar}\n• বাংলা: ${q.bn}\n• English: ${q.en}`,
        "quran"
      );
    }

    case "qibla": {
      const cityKey = String(args[0] || "dhaka").toLowerCase();
      let lat;
      let lon;
      let label;
      if (args.length >= 2 && !isNaN(parseFloat(args[0])) && !isNaN(parseFloat(args[1]))) {
        lat = parseFloat(args[0]);
        lon = parseFloat(args[1]);
        label = `${lat}, ${lon}`;
      } else {
        const preset = CITY_COORDS[cityKey] || CITY_COORDS.dhaka;
        lat = preset.lat;
        lon = preset.lon;
        label = preset.name;
      }
      const res = calculateQiblaBearing(lat, lon);
      return api.sendMessage(
        `🧭 কিবলার দিক (Qibla Compass — ${label}):\n• কোণ (Bearing from North): ${res.bearing}°\n• দিক (Direction): ${res.compass}\n(উদাহরণ: /qibla dhaka অথবা /qibla 23.81 90.41)`,
        threadID,
        messageID
      );
    }

    case "janazah": {
      return api.sendMessage(
        "🤲 জানাজার নামাজের নিয়ম (Janazah Prayer Steps):\n" +
        "১. প্রথম তাকবীর (আল্লাহু আকবর) — সানা ও সূরা ফাতিহা পড়া।\n" +
        "২. দ্বিতীয় তাকবীর — দরুদ ইব্রাহিম পড়া।\n" +
        "৩. তৃতীয় তাকবীর — মৃত ব্যক্তির মাগফিরাতের দোয়া (اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا...)।\n" +
        "৪. চতুর্থ তাকবীর — ডানে ও বামে সালাম ফেরানো।",
        threadID,
        messageID
      );
    }

    case "eidcard": {
      const recipient = args.join(" ").trim() || senderName;
      const png = renderEidCardPng(recipient, senderName);
      return sendPngCard(api, event, png, `🌙 ঈদ মোবারক! ${recipient}-এর জন্য বিশেষ কার্ড।`, "eidcard");
    }

    case "istighfar": {
      const step = Math.min(100, Math.max(1, parseInt(args[0], 10) || 1));
      const prof = incrementCounter(senderID, "istighfar", step);
      return api.sendMessage(
        `🤲 সাইয়্যেদুল ইস্তেগফার ও তওবা:\nاللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ...\n\n📿 ${senderName}-এর মোট ইস্তেগফার: ${prof.istighfar} বার (+${step})`,
        threadID,
        messageID
      );
    }
  }
}

module.exports = { runIslamicCommand };
