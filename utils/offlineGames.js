const { createCanvas } = require("canvas");
const { getStore } = require("./store");

const RIDDLES = [
  { q: "কোন জিনিস ভাঙলে তবেই ব্যবহার করা যায়? (What has to be broken before you can use it?)", a: ["egg", "ডিম"] },
  { q: "যতই ব্যবহার করবে ততই বাড়বে — কী সেটা? (What gets bigger the more you take away?)", a: ["hole", "গর্ত"] },
  { q: "কোন ঘরের কোনো দরজা বা জানালা নেই? (What room has no doors or windows?)", a: ["mushroom", "মাশরুম", "ব্যাঙের ছাতা"] },
  { q: "সারা দিন ঘোরে কিন্তু এক পা-ও নড়ে না — কী? (What has hands and a face, but can't hold anything or smile?)", a: ["clock", "ঘড়ি", "watch"] },
  { q: "জলে জন্মায় কিন্তু জলে পড়লে গলে যায় — কী? (Born in water, dissolves in water?)", a: ["salt", "লবণ"] },
  { q: "কোন চাবি দিয়ে কোনো তালা খোলা যায় না? (What key can't open any lock?)", a: ["keyboard", "monkey", "piano", "কিবোর্ড"] },
  { q: "একটা গাছে ১২টি ডাল, প্রতিটি ডালে ৩০টি পাতা — কী? (A tree with 12 branches and 30 leaves each?)", a: ["year", "calendar", "বছর", "ক্যালেন্ডার"] },
  { q: "সব সময় সামনে থাকে কিন্তু দেখা যায় না — কী? (Always in front of you, never seen?)", a: ["future", "ভবিষ্যৎ"] }
];

const SCRAMBLE_WORDS = [
  { word: "BANGLADESH", hint: "Riverine South Asian country" },
  { word: "MESSENGER", hint: "Chat platform you are using" },
  { word: "JAVASCRIPT", hint: "Popular web programming language" },
  { word: "RAMADAN", hint: "Holy month of fasting" },
  { word: "KEYBOARD", hint: "Input device for typing" },
  { word: "CHOCOLATE", hint: "Sweet cocoa treat" },
  { word: "MOUNTAIN", hint: "Tall natural landform" },
  { word: "DIAMOND", hint: "Hardest natural gemstone" },
  { word: "PYRAMID", hint: "Ancient Egyptian structure" },
  { word: "SUNRISE", hint: "Morning sky event" }
];

const TRUTHS = [
  "তোমার ফোনে শেষ কোন ছবিটি তুলেছিলে? (What was the last photo you took?)",
  "স্কুল বা কলেজের সবচেয়ে মজার স্মৃতি কী? (Funniest school/college memory?)",
  "কোন খাবার ছাড়া তুমি এক সপ্তাহ থাকতে পারবে না? (One food you can't skip for a week?)",
  "সবচেয়ে বেশি কোন অ্যাপ ব্যবহার করো প্রতিদিন? (Which app do you open most every day?)",
  "জীবনে শেখা সেরা উপদেশ কী ছিল? (Best advice you ever received?)"
];

const DARES = [
  "গ্রুপে 'আমি আজ অনেক খুশি!' লিখে ১টি ভয়েস বা মেসেজ দাও! (Send 'I am super happy today!' in the chat)",
  "তোমার নামের অক্ষরগুলো উল্টো করে গ্রুপে লেখো! (Write your name backwards right now!)",
  "গ্রুপের প্রিয় একজন বন্ধুকে প্রশংসা করে ১ লাইন লেখো! (Send a kind compliment to one friend here)",
  "সবশেষ শোনা গানের নাম গ্রুপে শেয়ার করো! (Share the last song you listened to)",
  "১ থেকে ১০ পর্যন্ত ইংরেজিতে স্পেস ছাড়া টাইপ করো! (Type 1 to 10 in words without spaces)"
];

const EIGHTBALL_REPLIES = [
  "✅ অবশ্যই হ্যাঁ! (It is certain.)",
  "🌟 সব লক্ষণ ভালো দেখাচ্ছে। (Signs point to yes.)",
  "👍 খুব ভালো সম্ভাবনা আছে। (Most likely.)",
  "🤔 এখনই নিশ্চিত বলা যাচ্ছে না, আবার চেষ্টা করো। (Ask again later.)",
  "⚖️ অর্ধেক হ্যাঁ, অর্ধেক না — ভেবে সিদ্ধান্ত নাও। (Better think twice.)",
  "❌ এখন সম্ভাবনা কম দেখাচ্ছে। (Don't count on it.)",
  "🚫 না, অন্য পথ চেষ্টা করো। (My sources say no.)"
];

const WORDCHAIN_SEEDS = ["apple", "tiger", "river", "ocean", "mango", "dhaka", "robot", "music", "light", "train"];

const ODD_OUT_SETS = [
  { items: ["Apple", "Mango", "Banana", "Potato"], odd: "potato", reason: "Potato is a vegetable; others are fruits." },
  { items: ["Dhaka", "Tokyo", "London", "Ganga"], odd: "ganga", reason: "Ganga is a river; others are capital cities." },
  { items: ["Mars", "Venus", "Jupiter", "Moon"], odd: "moon", reason: "Moon is a natural satellite; others are planets." },
  { items: ["NodeJS", "Python", "Ruby", "Photoshop"], odd: "photoshop", reason: "Photoshop is a design tool; others are programming languages." },
  { items: ["Cricket", "Football", "Tennis", "Guitar"], odd: "guitar", reason: "Guitar is a musical instrument; others are sports." }
];

const IQ_QUESTIONS = [
  { q: "Series: 2, 6, 12, 20, 30, ? (Next number)", a: "42", hint: "+4, +6, +8, +10, +12" },
  { q: "If CAT = 24 (3+1+20), then DOG = ?", a: "26", hint: "4+15+7" },
  { q: "A clock shows 3:15. What is the acute angle (approx integer degrees, e.g. 7 or 7.5)?", a: "7.5", hint: "Minute hand at 90°, hour hand at 97.5°" },
  { q: "Series: 1, 1, 2, 3, 5, 8, 13, ?", a: "21", hint: "Fibonacci sequence" },
  { q: "How many months in a year have 28 days?", a: "12", hint: "Every month has at least 28 days!" }
];

function scrambleString(word) {
  const arr = word.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const joined = arr.join("");
  return joined === word ? arr.reverse().join("") : joined;
}

function playRps(choiceRaw = "") {
  const map = { r: "rock", rock: "rock", পাথর: "rock", p: "paper", paper: "paper", কাগজ: "paper", s: "scissors", scissors: "scissors", scissor: "scissors", কাঁচি: "scissors" };
  const user = map[String(choiceRaw || "").trim().toLowerCase()];
  if (!user) return { ok: false, error: "Choose rock, paper, or scissors (e.g., /rps rock)." };
  const opts = ["rock", "paper", "scissors"];
  const bot = opts[Math.floor(Math.random() * opts.length)];
  const emoji = { rock: "🪨", paper: "📄", scissors: "✂️" };
  let outcome = "draw";
  if (
    (user === "rock" && bot === "scissors") ||
    (user === "paper" && bot === "rock") ||
    (user === "scissors" && bot === "paper")
  ) {
    outcome = "win";
  } else if (user !== bot) {
    outcome = "lose";
  }
  return { ok: true, user, bot, outcome, emoji };
}

function rollDice(spec = "1d6") {
  const clean = String(spec || "1d6").trim().toLowerCase();
  let count = 1;
  let sides = 6;
  const diceMatch = clean.match(/^(\d+)d(\d+)$/);
  if (diceMatch) {
    count = Math.min(10, Math.max(1, parseInt(diceMatch[1], 10)));
    sides = Math.min(1000, Math.max(2, parseInt(diceMatch[2], 10)));
  } else if (/^\d+$/.test(clean)) {
    sides = Math.min(1000, Math.max(2, parseInt(clean, 10)));
  }
  const rolls = [];
  for (let i = 0; i < count; i++) {
    rolls.push(1 + Math.floor(Math.random() * sides));
  }
  const total = rolls.reduce((a, b) => a + b, 0);
  return { count, sides, rolls, total };
}

function renderBingoCardPng(playerName = "Player") {
  const canvas = createCanvas(640, 700);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 640, 700);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 40px Sans";
  ctx.textAlign = "center";
  ctx.fillText("B   I   N   G   O", 320, 64);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "18px Sans";
  ctx.fillText(`Player: ${String(playerName).slice(0, 26)}`, 320, 98);

  const ranges = [
    [1, 15],
    [16, 30],
    [31, 45],
    [46, 60],
    [61, 75]
  ];
  const cols = ranges.map(([min, max]) => {
    const pool = [];
    for (let n = min; n <= max; n++) pool.push(n);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 5);
  });

  const startX = 70;
  const startY = 128;
  const cell = 100;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const x = startX + c * cell;
      const y = startY + r * cell;
      const isFree = r === 2 && c === 2;
      ctx.fillStyle = isFree ? "#0284c7" : "#1e293b";
      ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
      ctx.fillStyle = "#f8fafc";
      ctx.font = isFree ? "bold 20px Sans" : "bold 28px Sans";
      ctx.textBaseline = "middle";
      ctx.fillText(isFree ? "FREE" : String(cols[c][r]), x + cell / 2, y + cell / 2);
    }
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px Sans";
  ctx.fillText("Al Mamun khan (@hunterking42) · Offline Game", 320, 666);
  return canvas.toBuffer("image/png");
}

function renderTicTacBoardPng(board, statusLine = "Reply 1-9 to place X") {
  const canvas = createCanvas(520, 600);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 520, 600);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 26px Sans";
  ctx.textAlign = "center";
  ctx.fillText("TIC - TAC - TOE", 260, 48);

  const size = 140;
  const ox = 50;
  const oy = 80;
  for (let i = 0; i < 9; i++) {
    const r = Math.floor(i / 3);
    const c = i % 3;
    const x = ox + c * size;
    const y = oy + r * size;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);

    const val = board[i];
    ctx.textBaseline = "middle";
    if (val === "X") {
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 64px Sans";
      ctx.fillText("X", x + size / 2, y + size / 2);
    } else if (val === "O") {
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 64px Sans";
      ctx.fillText("O", x + size / 2, y + size / 2);
    } else {
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 24px Sans";
      ctx.fillText(String(i + 1), x + size / 2, y + size / 2);
    }
  }

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "18px Sans";
  ctx.fillText(String(statusLine).slice(0, 44), 260, 540);
  ctx.fillStyle = "#64748b";
  ctx.font = "14px Sans";
  ctx.fillText("MAMUN_BOT Offline Mini-Game", 260, 575);
  return canvas.toBuffer("image/png");
}

function checkTicTacWinner(b) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  for (const [a, c, d] of lines) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.every(Boolean) ? "DRAW" : null;
}

function checkAnagramPair(aRaw, bRaw) {
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "").split("").sort().join("");
  const a = norm(aRaw);
  const b = norm(bRaw);
  return Boolean(a && b && a === b);
}

function awardGameWin(uid, bonusXp = 25) {
  try {
    const store = getStore();
    return store.updateOfflineProfile(uid, (p) => {
      p.xp = Number(p.xp || 0) + bonusXp;
      p.gamesWon = Number(p.gamesWon || 0) + 1;
      return p;
    });
  } catch {
    return null;
  }
}

module.exports = {
  RIDDLES,
  SCRAMBLE_WORDS,
  TRUTHS,
  DARES,
  EIGHTBALL_REPLIES,
  WORDCHAIN_SEEDS,
  ODD_OUT_SETS,
  IQ_QUESTIONS,
  scrambleString,
  playRps,
  rollDice,
  renderBingoCardPng,
  renderTicTacBoardPng,
  checkTicTacWinner,
  checkAnagramPair,
  awardGameWin
};
