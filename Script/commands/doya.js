const fs = require("fs-extra");
const path = require("path");
const { renderQuoteBoardCard } = require("../../utils/canvasTemplates");

const DUAS = [
  {
    title: "১. গুনাহ মাফ ও নেক সাহচর্যের দোয়া",
    body: "رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَكَفِّرْ عَنَّا سَيِّئَاتِنَا\n\nঅর্থ: হে আমাদের পালনকর্তা, আমাদের গুনাহসমূহ মাফ করে দাও, আমাদের থেকে সকল মন্দ দূর করে দাও এবং আমাদের নেক লোকদের সাহচর্য দান করো।"
  },
  {
    title: "২. উত্তম জীবনসঙ্গী ও পরিবারের জন্য দোয়া",
    body: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا\n\nউচ্চারণ: রাব্বানা হাব্লানা মিন আযওয়াজিনা ওয়া জুর্রিয়্যাতিনা কুর্রাতা আ'ইউনিও ওয়াজআলনা লিলমুত্তাক্বিনা ইমামা।"
  },
  {
    title: "৩. জ্ঞান বৃদ্ধির দোয়া",
    body: "رَّبِّ زِدْنِي عِلْمًا\n\nউচ্চারণ: রাব্বি যিদনি ইলমা।\nঅর্থ: হে আমার প্রতিপালক, আমার জ্ঞান বৃদ্ধি করে দিন। (সূরা ত্বা-হা: ১১৪)"
  },
  {
    title: "৪. জাহান্নাম থেকে মুক্তির ও জান্নাতের দোয়া",
    body: "اللَّهُمَّ إِنَّا نَسْأَلُكَ الْجَنَّةَ وَنَعُوذُ بِكَ مِنَ النَّارِ\n\nউচ্চারণ: আল্লাহুম্মা ইন্না নাসআলুকাল জান্নাতা ওয়া নাউযু বিকা মিনান্নার।\nঅর্থ: হে আল্লাহ, আমরা আপনার কাছে জান্নাত চাই এবং জাহান্নাম থেকে আশ্রয় চাই।"
  },
  {
    title: "৫. আল্লাহর শাস্তি থেকে হেফাজতের দোয়া",
    body: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ\n\nউচ্চারণ: আল্লাহুম্মা ক্বিনি আযাবাকা ইয়াওমা তাবআছু ইবাদাকা।\nঅর্থ: হে আল্লাহ, যেদিন আপনি আপনার বান্দাদের পুনরুত্থিত করবেন সেদিন আমাকে আপনার আযাব থেকে রক্ষা করুন।"
  },
  {
    title: "৬. ক্ষমা ও রহমতের দোয়া",
    body: "رَبَّنَا آمَنَّا فَاغْفِرْ لَنَا وَارْحَمْنَا وَأَنْتَ خَيْرُ الرَّاحِمِينَ\n\nউচ্চারণ: রাব্বানা আমান্না ফাগফিরলানা ওয়ারহামনা ওয়া আনতা খাইরুর রাহিমিন।"
  },
  {
    title: "৭. সাধ্যের অতিরিক্ত বোঝা থেকে মুক্তির দোয়া",
    body: "رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا\n\nঅর্থ: হে আমাদের প্রতিপালক, আমাদের ওপর এমন বোঝা চাপাবেন না যা বহনের শক্তি আমাদের নেই। আমাদের ক্ষমা ও দয়া করুন।"
  },
  {
    title: "৮. পিতা-মাতার জন্য দোয়া",
    body: "رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا\n\nউচ্চারণ: রাব্বির হামহুমা কামা রাব্বাইয়ানি সাগিরা।\nঅর্থ: হে আমার প্রতিপালক, তাদের প্রতি দয়া করুন যেমন তারা আমাকে শৈশবে লালন-পালন করেছেন।"
  },
  {
    title: "৯. দ্বীনের ওপর অবিচল থাকার দোয়া",
    body: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ\n\nউচ্চারণ: ইয়া মুক্বাল্লিবাল ক্বুলুব, ছাব্বিত ক্বালবি আলা দিনিক।\nঅর্থ: হে হৃদয় পরিবর্তনকারী, আমার অন্তরকে আপনার দ্বীনের ওপর অবিচল রাখুন।"
  },
  {
    title: "১০. কবর যিয়ারতের নিয়ম ও দোয়া",
    body: "السلام عليكم أهل الديار من المؤمنين والمسلمين\n\nদোয়া পাঠ শেষে কবরবাসীর মাগফিরাত ও শান্তির জন্য হাত তুলে দোয়া করবেন।"
  }
];

module.exports.config = {
  name: "doya",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Daily Bangla & Arabic Duas (Reply by number)",
  commandCategory: "Islamic",
  usages: "doya",
  cooldowns: 5
};

module.exports.handleReply = async ({ api, event, handleReply }) => {
  const { threadID, messageID, body } = event;
  if (handleReply.type !== "choose_dua") return;

  const num = parseInt(String(body || "").trim(), 10);
  if (Number.isNaN(num) || num < 1 || num > DUAS.length) {
    return api.sendMessage(`•—»✨ অনুগ্রহ করে ১ থেকে ${DUAS.length} এর মধ্যে একটি সংখ্যা লিখে রিপ্লাই দিন।`, threadID, messageID);
  }

  const picked = DUAS[num - 1];
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `doya_${num}_${Date.now()}.png`);

  try {
    api.unsendMessage(handleReply.messageID);
  } catch {}

  try {
    const buf = await renderQuoteBoardCard({
      title: picked.title,
      subtitle: "দৈনন্দিন প্রয়োজনীয় দোয়া",
      text: picked.body.replace(/\n+/g, " "),
      theme: "board"
    });
    fs.writeFileSync(outPath, buf);
    return api.sendMessage(
      { body: `${picked.title}\n\n${picked.body}`, attachment: fs.createReadStream(outPath) },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch {} },
      messageID
    );
  } catch {
    return api.sendMessage(`${picked.title}\n\n${picked.body}`, threadID, messageID);
  }
};

module.exports.run = async ({ api, event }) => {
  const { threadID, senderID, messageID } = event;
  const list = DUAS.map((d) => d.title).join("\n");
  return api.sendMessage(
    `╭•┄┅════❁🌺❁════┅┄•╮\n কিছু সহজ ও প্রয়োজনীয় দোয়া ❤️🤲\n╰•┄┅════❁🌺❁════┅┄•╯\n\n${list}\n\n✨ এই মেসেজে ১-${DUAS.length} নম্বর রিপ্লাই দিন।`,
    threadID,
    (error, info) => {
      if (!error && info) {
        global.client.handleReply.push({
          type: "choose_dua",
          name: this.config.name,
          author: senderID,
          messageID: info.messageID
        });
      }
    },
    messageID
  );
};