const { runGameCommand, handleGameReply } = require("./offlineHandlersGames");
const { runIslamicCommand } = require("./offlineHandlersIslamic");
const { runCanvasCommand } = require("./offlineHandlersCanvas");
const { runDevCommand } = require("./offlineHandlersDev");
const { runEcoCommand } = require("./offlineHandlersEco");

const PACK_COMMANDS = [
  // 1. Games & Trivia (20)
  { name: "rps", cat: "Games & Trivia", desc: "Rock Paper Scissors vs bot", usage: "rps <rock|paper|scissors>" },
  { name: "guessnum", cat: "Games & Trivia", desc: "Guess a secret number 1-100", usage: "guessnum", reply: true },
  { name: "scramble", cat: "Games & Trivia", desc: "Unscramble hidden English words", usage: "scramble", reply: true },
  { name: "riddle", cat: "Games & Trivia", desc: "Bilingual brain-teaser riddle quiz", usage: "riddle", reply: true },
  { name: "truthdare", cat: "Games & Trivia", desc: "Clean SFW Truth or Dare prompt", usage: "truthdare [truth|dare]" },
  { name: "eightball", cat: "Games & Trivia", desc: "Magic 8-Ball fortune oracle", usage: "eightball <question>" },
  { name: "dice", cat: "Games & Trivia", desc: "Roll custom dice (e.g. 2d6)", usage: "dice [NdM]" },
  { name: "spinwheel", cat: "Games & Trivia", desc: "Spin wheel across custom options", usage: "spinwheel [a, b, c]" },
  { name: "memory", cat: "Games & Trivia", desc: "Reverse emoji sequence memory test", usage: "memory", reply: true },
  { name: "reaction", cat: "Games & Trivia", desc: "Timed fast-typing challenge", usage: "reaction", reply: true },
  { name: "tictac", cat: "Games & Trivia", desc: "Offline Canvas Tic-Tac-Toe vs Bot", usage: "tictac", reply: true },
  { name: "wordchain", cat: "Games & Trivia", desc: "Interactive word chain starter", usage: "wordchain", reply: true },
  { name: "cricket", cat: "Games & Trivia", desc: "Mini 1-over cricket match simulator", usage: "cricket" },
  { name: "penalty", cat: "Games & Trivia", desc: "Football penalty shootout game", usage: "penalty [left|center|right]" },
  { name: "treasure", cat: "Games & Trivia", desc: "3-chest treasure hunt mini-game", usage: "treasure", reply: true },
  { name: "carddraw", cat: "Games & Trivia", desc: "High-card duel against the bot", usage: "carddraw" },
  { name: "bingo", cat: "Games & Trivia", desc: "Generate offline 5x5 Bingo card PNG", usage: "bingo" },
  { name: "oddout", cat: "Games & Trivia", desc: "Find the odd word out puzzle", usage: "oddout", reply: true },
  { name: "anagram", cat: "Games & Trivia", desc: "Anagram checker and word mixer", usage: "anagram <w1 | w2>" },
  { name: "iqtest", cat: "Games & Trivia", desc: "Logic & pattern IQ challenge", usage: "iqtest", reply: true },

  // 2. Islamic & Calendar (20)
  { name: "asmaulhusna", cat: "Islamic & Calendar", desc: "99 Names of Allah (Bangla & English)", usage: "asmaulhusna [1-38]" },
  { name: "sunnah", cat: "Islamic & Calendar", desc: "Daily Sunnah habit reminder", usage: "sunnah" },
  { name: "adhkar", cat: "Islamic & Calendar", desc: "Morning and evening adhkar guide", usage: "adhkar" },
  { name: "sleepdua", cat: "Islamic & Calendar", desc: "Bedtime and waking up duas", usage: "sleepdua" },
  { name: "traveldua", cat: "Islamic & Calendar", desc: "Dua for safe journey (Safar)", usage: "traveldua" },
  { name: "studydua", cat: "Islamic & Calendar", desc: "Dua for knowledge and exams", usage: "studydua" },
  { name: "eatingdua", cat: "Islamic & Calendar", desc: "Duas before and after meals", usage: "eatingdua" },
  { name: "masjiddua", cat: "Islamic & Calendar", desc: "Duas entering and leaving Masjid", usage: "masjiddua" },
  { name: "tasbih", cat: "Islamic & Calendar", desc: "Persistent user digital tasbih counter", usage: "tasbih [count]" },
  { name: "hijri", cat: "Islamic & Calendar", desc: "Gregorian to Hijri Islamic date converter", usage: "hijri [YYYY-MM-DD]" },
  { name: "zakat", cat: "Islamic & Calendar", desc: "2.5% Zakat and Nisab calculator", usage: "zakat <wealth> [nisab]" },
  { name: "ramadan", cat: "Islamic & Calendar", desc: "Ramadan Niyyah and Iftar duas", usage: "ramadan" },
  { name: "jummah", cat: "Islamic & Calendar", desc: "Friday Jummah Sunnah checklist", usage: "jummah" },
  { name: "salahguide", cat: "Islamic & Calendar", desc: "5 daily prayers Rakaat reference", usage: "salahguide" },
  { name: "wuduguide", cat: "Islamic & Calendar", desc: "Fard and Sunnah steps of Wudu", usage: "wuduguide" },
  { name: "quranquote", cat: "Islamic & Calendar", desc: "Curated Quran reflection Canvas card", usage: "quranquote" },
  { name: "qibla", cat: "Islamic & Calendar", desc: "Qibla compass bearing calculator", usage: "qibla [city | lat lon]" },
  { name: "janazah", cat: "Islamic & Calendar", desc: "Janazah prayer steps and dua", usage: "janazah" },
  { name: "eidcard", cat: "Islamic & Calendar", desc: "Custom Eid Mubarak Canvas greeting card", usage: "eidcard [name]" },
  { name: "istighfar", cat: "Islamic & Calendar", desc: "Sayyidul Istighfar and counter", usage: "istighfar [count]" },

  // 3. Canvas Cards (20)
  { name: "idcard", cat: "Canvas Cards", desc: "Official member ID Canvas card", usage: "idcard [@mention|role]" },
  { name: "wanted", cat: "Canvas Cards", desc: "Classic SFW Wanted poster card", usage: "wanted [@mention|reason]" },
  { name: "welcomecard", cat: "Canvas Cards", desc: "Offline welcome graphic banner", usage: "welcomecard [@mention]" },
  { name: "certificate", cat: "Canvas Cards", desc: "Certificate of Excellence graphic", usage: "certificate [@mention|reason]" },
  { name: "lovemeter", cat: "Canvas Cards", desc: "Clean bond & appreciation meter", usage: "lovemeter @mention" },
  { name: "friendpass", cat: "Canvas Cards", desc: "Best friends passport graphic card", usage: "friendpass @mention" },
  { name: "trophy", cat: "Canvas Cards", desc: "Champion gold trophy graphic card", usage: "trophy [@mention]" },
  { name: "quoteposter", cat: "Canvas Cards", desc: "Editorial quote poster Canvas card", usage: "quoteposter <quote>" },
  { name: "breakingnews", cat: "Canvas Cards", desc: "Broadcast breaking news headline card", usage: "breakingnews <headline>" },
  { name: "avatarframe", cat: "Canvas Cards", desc: "Royal ring border avatar frame", usage: "avatarframe [@mention]" },
  { name: "retrocard", cat: "Canvas Cards", desc: "Retro arcade gamer frame card", usage: "retrocard [@mention]" },
  { name: "polaroid", cat: "Canvas Cards", desc: "Vintage Polaroid photo frame", usage: "polaroid [@mention|caption]" },
  { name: "nowplaying", cat: "Canvas Cards", desc: "Music player album graphic card", usage: "nowplaying <song | artist>" },
  { name: "termcard", cat: "Canvas Cards", desc: "Developer terminal snippet PNG card", usage: "termcard <code>" },
  { name: "statscard", cat: "Canvas Cards", desc: "Visual member stats & wallet card", usage: "statscard [@mention]" },
  { name: "nameplate", cat: "Canvas Cards", desc: "Gold custom nameplate banner PNG", usage: "nameplate <name>" },
  { name: "eidframe", cat: "Canvas Cards", desc: "Crescent Eid avatar frame graphic", usage: "eidframe [@mention]" },
  { name: "bdaycrown", cat: "Canvas Cards", desc: "Birthday crown celebration frame", usage: "bdaycrown [@mention]" },
  { name: "compliment", cat: "Canvas Cards", desc: "Positive encouragement graphic card", usage: "compliment [@mention]" },
  { name: "pollcard", cat: "Canvas Cards", desc: "Visual poll bar-chart PNG card", usage: "pollcard Question | A:40 | B:60" },

  // 4. Dev & Utilities (20)
  { name: "jsonfmt", cat: "Dev & Utilities", desc: "Validate and pretty-print JSON", usage: "jsonfmt <json>" },
  { name: "base64", cat: "Dev & Utilities", desc: "Base64 encode and decode text", usage: "base64 <encode|decode> <text>" },
  { name: "urlencode", cat: "Dev & Utilities", desc: "URL percent-encode and decode", usage: "urlencode <encode|decode> <text>" },
  { name: "hashgen", cat: "Dev & Utilities", desc: "Generate SHA256/SHA512/MD5 hashes", usage: "hashgen [algo] <text>" },
  { name: "passgen", cat: "Dev & Utilities", desc: "Generate strong random password", usage: "passgen [length]" },
  { name: "regextest", cat: "Dev & Utilities", desc: "Test regular expressions safely", usage: "regextest /pattern/i | text" },
  { name: "roman", cat: "Dev & Utilities", desc: "Convert integers <-> Roman numerals", usage: "roman <number|roman>" },
  { name: "baseconv", cat: "Dev & Utilities", desc: "Binary/Octal/Decimal/Hex converter", usage: "baseconv <num> [base]" },
  { name: "bmi", cat: "Dev & Utilities", desc: "Calculate Body Mass Index", usage: "bmi <kg> <cm>" },
  { name: "agecalc", cat: "Dev & Utilities", desc: "Calculate exact age and total days", usage: "agecalc YYYY-MM-DD" },
  { name: "unitconv", cat: "Dev & Utilities", desc: "Convert length, weight & temperature", usage: "unitconv <val> <from> <to>" },
  { name: "emicalc", cat: "Dev & Utilities", desc: "Calculate monthly loan EMI & interest", usage: "emicalc <principal> <rate%> <months>" },
  { name: "splitbill", cat: "Dev & Utilities", desc: "Split group restaurant bill + tip", usage: "splitbill <total> <people> [tip%]" },
  { name: "pomodoro", cat: "Dev & Utilities", desc: "Plan a focused Pomodoro session", usage: "pomodoro [mins] [task]" },
  { name: "countdown", cat: "Dev & Utilities", desc: "Calculate days until target date", usage: "countdown YYYY-MM-DD [event]" },
  { name: "wordcount", cat: "Dev & Utilities", desc: "Count words, chars & reading time", usage: "wordcount <text>" },
  { name: "morse", cat: "Dev & Utilities", desc: "Encode and decode Morse code", usage: "morse <encode|decode> <text>" },
  { name: "cipher", cat: "Dev & Utilities", desc: "Caesar cipher & ROT13 text tool", usage: "cipher [shift] <text>" },
  { name: "colorcard", cat: "Dev & Utilities", desc: "Render Hex/RGB color swatch PNG", usage: "colorcard #0284c7" },
  { name: "worldclock", cat: "Dev & Utilities", desc: "Offline international multi-city clock", usage: "worldclock" },

  // 5. Economy & Leveling (20)
  { name: "streak", cat: "Economy & Leveling", desc: "Claim daily streak coins & XP", usage: "streak" },
  { name: "weekly", cat: "Economy & Leveling", desc: "Claim weekly 1000-coin bonus chest", usage: "weekly" },
  { name: "shift", cat: "Economy & Leveling", desc: "Complete a work shift for coins", usage: "shift" },
  { name: "bank", cat: "Economy & Leveling", desc: "View wallet cash & bank vault", usage: "bank" },
  { name: "deposit", cat: "Economy & Leveling", desc: "Deposit wallet coins into bank", usage: "deposit <amount|all>" },
  { name: "withdraw", cat: "Economy & Leveling", desc: "Withdraw coins from bank vault", usage: "withdraw <amount|all>" },
  { name: "paycoins", cat: "Economy & Leveling", desc: "Transfer coins to a group friend", usage: "paycoins @friend <amount>" },
  { name: "richlist", cat: "Economy & Leveling", desc: "View richest members leaderboard", usage: "richlist" },
  { name: "xpcard", cat: "Economy & Leveling", desc: "Render visual XP level Canvas card", usage: "xpcard" },
  { name: "rankbar", cat: "Economy & Leveling", desc: "Show text progress bar for level", usage: "rankbar" },
  { name: "catalog", cat: "Economy & Leveling", desc: "Browse offline badge & title shop", usage: "catalog" },
  { name: "buybadge", cat: "Economy & Leveling", desc: "Buy a profile badge with coins", usage: "buybadge <id>" },
  { name: "equipbadge", cat: "Economy & Leveling", desc: "Equip an owned badge title", usage: "equipbadge <name>" },
  { name: "giftcoin", cat: "Economy & Leveling", desc: "Send free daily gift coins to friend", usage: "giftcoin @friend" },
  { name: "petcare", cat: "Economy & Leveling", desc: "Feed, play & level up virtual pet", usage: "petcare [feed|play|rename]" },
  { name: "scratch", cat: "Economy & Leveling", desc: "Scratch a 50-coin luck ticket", usage: "scratch" },
  { name: "vault", cat: "Economy & Leveling", desc: "Collect 5% daily bank vault interest", usage: "vault" },
  { name: "achievements", cat: "Economy & Leveling", desc: "View unlocked milestone badges", usage: "achievements" },
  { name: "squad", cat: "Economy & Leveling", desc: "Create or view your group squad tag", usage: "squad [create <name>]" },
  { name: "quest", cat: "Economy & Leveling", desc: "Daily offline quests and coin claim", usage: "quest [claim]" }
];

const CMD_MAP = new Map(PACK_COMMANDS.map((c) => [c.name, c]));

async function handleCommand(name, ctx) {
  const meta = CMD_MAP.get(name);
  if (!meta) return;
  if (meta.cat === "Games & Trivia") return runGameCommand(name, ctx);
  if (meta.cat === "Islamic & Calendar") return runIslamicCommand(name, ctx);
  if (meta.cat === "Canvas Cards") return runCanvasCommand(name, ctx);
  if (meta.cat === "Dev & Utilities") return runDevCommand(name, ctx);
  if (meta.cat === "Economy & Leveling") return runEcoCommand(name, ctx);
}

async function handleReply(name, ctx) {
  const meta = CMD_MAP.get(name);
  if (!meta || meta.cat !== "Games & Trivia") return;
  return handleGameReply(name, ctx);
}

module.exports = {
  PACK_COMMANDS,
  CMD_MAP,
  handleCommand,
  handleReply
};
