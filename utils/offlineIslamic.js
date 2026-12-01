const { createCanvas } = require("canvas");
const { getStore } = require("./store");

const ASMA_UL_HUSNA = [
  ["ٱلرَّحْمَـٰنُ", "Ar-Rahman", "পরম করুণাময়", "The Most Gracious"],
  ["ٱلرَّحِيمُ", "Ar-Rahim", "অসীম দয়ালু", "The Most Merciful"],
  ["ٱلْمَلِكُ", "Al-Malik", "সর্বময় ক্ষমতার অধিপতি", "The King and Owner of Dominion"],
  ["ٱلْقُدُّوسُ", "Al-Quddus", "মহাপবিত্র", "The Absolutely Pure"],
  ["ٱلسَّلَامُ", "As-Salam", "শান্তি ও নিরাপত্তার উৎস", "The Source of Peace"],
  ["ٱلْمُؤْمِنُ", "Al-Mu'min", "নিরাপত্তা দানকারী", "The Giver of Faith and Security"],
  ["ٱلْمُهَيْمِنُ", "Al-Muhaymin", "সর্ববিষয়ের রক্ষক", "The Guardian and Overseer"],
  ["ٱلْعَزِيزُ", "Al-Aziz", "মহাপরাক্রমশালী", "The All-Mighty"],
  ["ٱلْجَبَّارُ", "Al-Jabbar", "মহাপ্রতাপশালী", "The Compeller, Restorer"],
  ["ٱلْمُتَكَبِّرُ", "Al-Mutakabbir", "সর্বশ্রেষ্ঠ ও গৌরবান্বিত", "The Supreme, Majestic"],
  ["ٱلْخَالِقُ", "Al-Khaliq", "সৃষ্টিকর্তা", "The Creator"],
  ["ٱلْبَارِئُ", "Al-Bari'", "উদ্ভাবনকারী", "The Evolver"],
  ["ٱلْمُصَوِّرُ", "Al-Musawwir", "আকৃতি দানকারী", "The Fashioner of Forms"],
  ["ٱلْغَفَّارُ", "Al-Ghaffar", "মহাক্ষমাশীল", "The All-Forgiving"],
  ["ٱلْقَهَّارُ", "Al-Qahhar", "মহা পরাক্রমশালী বিজয়ী", "The Subduer"],
  ["ٱلْوَهَّابُ", "Al-Wahhab", "মহাদাতা", "The Supreme Bestower"],
  ["ٱلرَّزَّاقُ", "Ar-Razzaq", "রিজিকদাতা", "The Provider"],
  ["ٱلْفَتَّاحُ", "Al-Fattah", "বিজয় ও কল্যাণের দ্বার উন্মোচনকারী", "The Opener, Victory Giver"],
  ["ٱلْعَلِيمُ", "Al-Alim", "সর্বজ্ঞ", "The All-Knowing"],
  ["ٱلسَّمِيعُ", "As-Sami'", "সর্বশ্রোতা", "The All-Hearing"],
  ["ٱلْبَصِيرُ", "Al-Basir", "সর্বদ্রষ্টা", "The All-Seeing"],
  ["ٱلْحَكَمُ", "Al-Hakam", "চূড়ান্ত বিচারক", "The Impartial Judge"],
  ["ٱلْعَدْلُ", "Al-Adl", "পরম ন্যায়বিচারক", "The Utterly Just"],
  ["ٱللَّطِيفُ", "Al-Latif", "অতি সূক্ষ্মদর্শী ও দয়ালু", "The Subtle One, Most Gentle"],
  ["ٱلْخَبِيرُ", "Al-Khabir", "সর্ববিষয়ে অবহিত", "The All-Aware"],
  ["ٱلْحَلِيمُ", "Al-Halim", "পরম সহনশীল", "The Most Forbearing"],
  ["ٱلْعَظِيمُ", "Al-Azim", "মহান ও মর্যাদাবান", "The Magnificent"],
  ["ٱلْغَفُورُ", "Al-Ghafur", "অতিশয় ক্ষমাশীল", "The Great Forgiver"],
  ["ٱلشَّكُورُ", "Ash-Shakur", "গুণগ্রাহী", "The Most Appreciative"],
  ["ٱلْحَفِيظُ", "Al-Hafiz", "সংরক্ষণকারী", "The Preserver"],
  ["ٱلْكَرِيمُ", "Al-Karim", "মহা সম্মানিত ও দানশীল", "The Most Generous"],
  ["ٱلْمُجِيبُ", "Al-Mujib", "দোয়া কবুলকারী", "The Responsive One"],
  ["ٱلْحَكِيمُ", "Al-Hakim", "পরম প্রজ্ঞাময়", "The All-Wise"],
  ["ٱلْوَدُودُ", "Al-Wadud", "অতি স্নেহময় ও ভালোবাসাময়", "The Most Loving"],
  ["ٱلْوَكِيلُ", "Al-Wakil", "সর্বোত্তম কর্মবিধায়ক", "The Trustee, Disposer of Affairs"],
  ["ٱلْقَوِيُّ", "Al-Qawiyy", "মহাশক্তিমান", "The All-Strong"],
  ["ٱلْحَيُّ", "Al-Hayy", "চিরঞ্জীব", "The Ever-Living"],
  ["ٱلْقَيُّومُ", "Al-Qayyum", "চিরস্থায়ী ও সবার ধারক", "The Sustainer of All Existence"]
];

const SUNNAH_REMINDERS = [
  { bn: "বিসমিল্লাহ বলে ডান হাতে খাবার খাওয়া ও খাবার শেষে আলহামদুলিল্লাহ বলা।", en: "Say Bismillah before eating with your right hand and Alhamdulillah after finishing." },
  { bn: "ঘরের মানুষ ও মুসলিম ভাইদের সাথে দেখা হলে সালাম দেওয়া।", en: "Greet others warmly with Assalamu Alaikum upon meeting or entering home." },
  { bn: "প্রতিদিন ফরজ নামাজের পাশাপাশি সুন্নত নামাজ ও মিসওয়াকের অভ্যাস করা।", en: "Maintain regular Sunnah prayers and Siwak (oral hygiene)." },
  { bn: "রাগ নিয়ন্ত্রণ করা, নম্র ভাষায় কথা বলা এবং অন্যকে কষ্ট না দেওয়া।", en: "Control anger, speak kindly, and avoid harming others." },
  { bn: "অপ্রয়োজনীয় কথা ও গীবত থেকে নিজেকে বিরত রাখা।", en: "Guard your tongue from gossip and idle speech." },
  { bn: "জুমার দিনে গোসল করা, পরিষ্কার পোশাক পরা ও সূরা কাহফ তিলাওয়াত করা।", en: "On Friday, take Ghusl, wear clean clothes, recite Surah Al-Kahf, and send Salawat." },
  { bn: "ঘুমানোর আগে ওজু করে আয়াতুল কুরসি ও তিন কুল পড়ে নেওয়া।", en: "Perform Wudu and recite Ayatul Kursi & 3 Quls before sleeping." }
];

const QURAN_QUOTES = [
  { ar: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا", bn: "নিশ্চয়ই কষ্টের সাথেই স্বস্তি রয়েছে।", en: "For indeed, with hardship will be ease.", ref: "Surah Ash-Sharh (94:5)" },
  { ar: "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا", bn: "আল্লাহ কোনো প্রাণীর ওপর তার সাধ্যের অতিরিক্ত বোঝা চাপান না।", en: "Allah does not burden a soul beyond that it can bear.", ref: "Surah Al-Baqarah (2:286)" },
  { ar: "فَٱذْكُرُونِىٓ أَذْكُرْكُمْ", bn: "অতএব তোমরা আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করবো।", en: "So remember Me; I will remember you.", ref: "Surah Al-Baqarah (2:152)" },
  { ar: "وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُ", bn: "যে আল্লাহর ওপর ভরসা করে, তার জন্য তিনিই যথেষ্ট।", en: "Whoever relies upon Allah – then He is sufficient for him.", ref: "Surah At-Talaq (65:3)" },
  { ar: "رَبِّ زِدْنِى عِلْمًا", bn: "হে আমার রব, আমার জ্ঞান বৃদ্ধি করে দিন।", en: "My Lord, increase me in knowledge.", ref: "Surah Ta-Ha (20:114)" }
];

const CITY_COORDS = {
  dhaka: { lat: 23.8103, lon: 90.4125, name: "Dhaka, BD" },
  chattogram: { lat: 22.3569, lon: 91.7832, name: "Chattogram, BD" },
  chittagong: { lat: 22.3569, lon: 91.7832, name: "Chattogram, BD" },
  sylhet: { lat: 24.8949, lon: 91.8687, name: "Sylhet, BD" },
  rajshahi: { lat: 24.3745, lon: 88.6042, name: "Rajshahi, BD" },
  khulna: { lat: 22.8456, lon: 89.5403, name: "Khulna, BD" },
  barishal: { lat: 22.701, lon: 90.3535, name: "Barishal, BD" },
  rangpur: { lat: 25.7439, lon: 89.2752, name: "Rangpur, BD" },
  london: { lat: 51.5072, lon: -0.1276, name: "London, UK" },
  dubai: { lat: 25.2048, lon: 55.2708, name: "Dubai, UAE" },
  riyadh: { lat: 24.7136, lon: 46.6753, name: "Riyadh, KSA" },
  nyc: { lat: 40.7128, lon: -74.006, name: "New York, USA" },
  tokyo: { lat: 35.6762, lon: 139.6503, name: "Tokyo, JP" }
};

function getHijriDateString(date = new Date()) {
  try {
    const enFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      timeZone: "Asia/Dhaka",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
    const greg = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(date);
    return { hijri: enFmt, gregorian: greg };
  } catch {
    return { hijri: "Hijri Calendar (Intl fallback)", gregorian: date.toISOString().slice(0, 10) };
  }
}

function calculateZakat(totalWealth, nisabThreshold = 85000) {
  const net = Math.max(0, Number(totalWealth || 0));
  const nisab = Math.max(1, Number(nisabThreshold || 85000));
  const eligible = net >= nisab;
  const zakatDue = eligible ? Number((net * 0.025).toFixed(2)) : 0;
  return { net, nisab, eligible, zakatDue };
}

function calculateQiblaBearing(latDeg, lonDeg) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const kaabaLat = toRad(21.4225);
  const kaabaLon = toRad(39.8262);
  const lat = toRad(latDeg);
  const lon = toRad(lonDeg);
  const dLon = kaabaLon - lon;
  const y = Math.sin(dLon) * Math.cos(kaabaLat);
  const x = Math.cos(lat) * Math.sin(kaabaLat) - Math.sin(lat) * Math.cos(kaabaLat) * Math.cos(dLon);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const compass = dirs[Math.round(bearing / 45) % 8];
  return { bearing: Number(bearing.toFixed(1)), compass };
}

function incrementCounter(uid, field = "tasbih", step = 1) {
  const store = getStore();
  return store.updateOfflineProfile(uid, (p) => {
    p[field] = Math.max(0, Number(p[field] || 0) + step);
    return p;
  });
}

function renderEidCardPng(recipient = "Dear Brother/Sister", sender = "Al Mamun khan") {
  const canvas = createCanvas(920, 520);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#064e3b";
  ctx.fillRect(0, 0, 920, 520);

  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 872, 472);
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, 844, 444);

  // Crescent moon
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(135, 135, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#064e3b";
  ctx.beginPath();
  ctx.arc(154, 126, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fef3c7";
  ctx.font = "bold 54px Sans";
  ctx.textAlign = "center";
  ctx.fillText("EID MUBARAK", 480, 175);

  ctx.fillStyle = "#a7f3d0";
  ctx.font = "26px Sans";
  ctx.fillText(`TaqabbalAllahu Minna Wa Minkum`, 460, 232);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px Sans";
  ctx.fillText(`Warm Wishes for: ${String(recipient).slice(0, 28)}`, 460, 315);

  ctx.fillStyle = "#fde68a";
  ctx.font = "20px Sans";
  ctx.fillText(`From: ${String(sender).slice(0, 32)} · MAMUN_BOT`, 460, 428);

  return canvas.toBuffer("image/png");
}

module.exports = {
  ASMA_UL_HUSNA,
  SUNNAH_REMINDERS,
  QURAN_QUOTES,
  CITY_COORDS,
  getHijriDateString,
  calculateZakat,
  calculateQiblaBearing,
  incrementCounter,
  renderEidCardPng
};
