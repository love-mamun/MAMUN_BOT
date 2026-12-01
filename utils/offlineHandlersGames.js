const fs = require("fs");
const path = require("path");
const {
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
} = require("./offlineGames");

function sendTempPng(api, event, pngBuf, body, prefix = "game") {
  const cacheDir = path.join(process.cwd(), "Script", "commands", "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `${prefix}_${Date.now()}_${event.senderID}.png`);
  fs.writeFileSync(outPath, pngBuf);
  return api.sendMessage(
    { body, attachment: fs.createReadStream(outPath) },
    event.threadID,
    () => { try { fs.unlinkSync(outPath); } catch {} },
    event.messageID
  );
}

function pushReply(info, extra) {
  if (!info || !info.messageID || !global.client || !Array.isArray(global.client.handleReply)) return;
  global.client.handleReply.push({
    messageID: info.messageID,
    ...extra
  });
}

async function runGameCommand(cmd, { api, event, args, Users }) {
  const { threadID, messageID, senderID } = event;
  const input = args.join(" ").trim();
  const senderName = (Users && typeof Users.getNameUser === "function")
    ? await Users.getNameUser(senderID).catch(() => "Player")
    : "Player";

  switch (cmd) {
    case "rps": {
      const res = playRps(args[0]);
      if (!res.ok) return api.sendMessage(`🪨📄✂️ ব্যবহার: /rps <rock|paper|scissors>`, threadID, messageID);
      if (res.outcome === "win") awardGameWin(senderID, 20);
      const outcomeText = res.outcome === "win" ? "🎉 তুমি জিতেছো! (+20 XP)" : res.outcome === "lose" ? "😅 বট জিতেছে!" : "🤝 ড্র হয়েছে!";
      return api.sendMessage(
        `তুমি: ${res.emoji[res.user]} (${res.user}) | বট: ${res.emoji[res.bot]} (${res.bot})\n${outcomeText}`,
        threadID,
        messageID
      );
    }

    case "guessnum": {
      const secret = 1 + Math.floor(Math.random() * 100);
      return api.sendMessage(
        "🎯 ১ থেকে ১০০ এর মধ্যে একটি সংখ্যা ভেবেছি! (Guess a number 1–100)\nএই মেসেজে রিপ্লাই দিয়ে তোমার অনুমান লেখো (৬ বার সুযোগ)।",
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "guessnum", author: senderID, secret, triesLeft: 6 });
        },
        messageID
      );
    }

    case "scramble": {
      const pick = SCRAMBLE_WORDS[Math.floor(Math.random() * SCRAMBLE_WORDS.length)];
      const scrambled = scrambleString(pick.word);
      return api.sendMessage(
        `🔤 এলোমেলো অক্ষর সাজিয়ে শব্দটি লেখো (Unscramble):\n👉 ${scrambled}\n💡 Hint: ${pick.hint}\n(এই মেসেজে রিপ্লাই দাও)`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "scramble", author: senderID, answer: pick.word });
        },
        messageID
      );
    }

    case "riddle": {
      const pick = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
      return api.sendMessage(
        `🧩 ধাঁধা (Riddle):\n${pick.q}\n\n👉 উত্তর দিতে এই মেসেজে রিপ্লাই করো!`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "riddle", author: senderID, answers: pick.a });
        },
        messageID
      );
    }

    case "truthdare": {
      const mode = (args[0] || (Math.random() < 0.5 ? "truth" : "dare")).toLowerCase();
      const isDare = mode.startsWith("d");
      const list = isDare ? DARES : TRUTHS;
      const line = list[Math.floor(Math.random() * list.length)];
      return api.sendMessage(`🎲 ${isDare ? "DARE" : "TRUTH"}:\n${line}`, threadID, messageID);
    }

    case "eightball": {
      if (!input) return api.sendMessage("🎱 একটি প্রশ্ন লিখো! যেমন: /eightball আজ কি আমার দিন ভালো যাবে?", threadID, messageID);
      const ans = EIGHTBALL_REPLIES[Math.floor(Math.random() * EIGHTBALL_REPLIES.length)];
      return api.sendMessage(`🎱 প্রশ্ন: ${input}\nউত্তর: ${ans}`, threadID, messageID);
    }

    case "dice": {
      const r = rollDice(args[0] || "1d6");
      return api.sendMessage(
        `🎲 Rolled ${r.count}d${r.sides}: [${r.rolls.join(", ")}]\nমোট (Total): ${r.total}`,
        threadID,
        messageID
      );
    }

    case "spinwheel": {
      const items = input
        ? input.split(/[,|]+/).map((s) => s.trim()).filter(Boolean)
        : ["☕ Tea Treat", "💎 Bonus XP", "🎯 Lucky Winner", "🎵 Sing a Song", "📚 Study Time"];
      const winner = items[Math.floor(Math.random() * items.length)];
      return api.sendMessage(`🎡 Spin Wheel Result:\n✨ 👉 ${winner}`, threadID, messageID);
    }

    case "memory": {
      const emojis = ["🍎", "🚀", "🌙", "🎧", "💎", "⚽", "🌸", "🔥"];
      const seq = Array.from({ length: 4 }, () => emojis[Math.floor(Math.random() * emojis.length)]).join(" ");
      return api.sendMessage(
        `🧠 Memory Test!\nনিচের ইমোজিগুলোর ঠিক উল্টো ক্রমে রিপ্লাই দাও (Reverse order):\n👉 ${seq}`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "memory", author: senderID, expected: seq.split(" ").reverse().join("") });
        },
        messageID
      );
    }

    case "reaction": {
      const words = ["MAMUN_BOT_2026", "DHAKA_EXPRESS", "BANGLADESH_ZINDABAD", "FAST_TYPER_PRO"];
      const target = words[Math.floor(Math.random() * words.length)];
      return api.sendMessage(
        `⚡ Fast Typing Race!\nঠিক যেমন আছে তেমন টাইপ করে রিপ্লাই দাও:\n👉 ${target}`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "reaction", author: senderID, target, startedAt: Date.now() });
        },
        messageID
      );
    }

    case "tictac": {
      const board = Array(9).fill("");
      const png = renderTicTacBoardPng(board, "Reply 1-9 to place your X");
      const cacheDir = path.join(process.cwd(), "Script", "commands", "cache");
      fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `ttt_${Date.now()}_${senderID}.png`);
      fs.writeFileSync(outPath, png);
      return api.sendMessage(
        { body: "❌⭕ Tic-Tac-Toe! ১ থেকে ৯ এর মধ্যে ঘর নম্বর লিখে রিপ্লাই দাও।", attachment: fs.createReadStream(outPath) },
        threadID,
        (err, info) => {
          try { fs.unlinkSync(outPath); } catch {}
          if (!err) pushReply(info, { name: "tictac", author: senderID, board });
        },
        messageID
      );
    }

    case "wordchain": {
      const seed = WORDCHAIN_SEEDS[Math.floor(Math.random() * WORDCHAIN_SEEDS.length)];
      const lastChar = seed.slice(-1);
      return api.sendMessage(
        `🔗 Word Chain!\nশুরু: "${seed.toUpperCase()}"\n👉 '${lastChar.toUpperCase()}' দিয়ে শুরু হওয়া একটি ইংরেজি শব্দ রিপ্লাই করো!`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "wordchain", author: senderID, needChar: lastChar, used: [seed] });
        },
        messageID
      );
    }

    case "cricket": {
      const outcomes = [0, 1, 2, 4, 6, "W"];
      let runs = 0;
      let wickets = 0;
      const balls = [];
      for (let i = 0; i < 6; i++) {
        const b = outcomes[Math.floor(Math.random() * outcomes.length)];
        balls.push(b);
        if (b === "W") {
          wickets += 1;
          if (wickets >= 2) break;
        } else {
          runs += b;
        }
      }
      if (runs >= 15) awardGameWin(senderID, 30);
      return api.sendMessage(
        `🏏 Super Over Scorecard (${senderName}):\nBalls: [ ${balls.join(" | ")} ]\nTotal: ${runs}/${wickets}${runs >= 15 ? " 🔥 Big Hitter (+30 XP)" : ""}`,
        threadID,
        messageID
      );
    }

    case "penalty": {
      const dirs = ["left", "center", "right"];
      const userDir = dirs.includes((args[0] || "").toLowerCase()) ? args[0].toLowerCase() : dirs[Math.floor(Math.random() * 3)];
      const keeperDir = dirs[Math.floor(Math.random() * 3)];
      const goal = userDir !== keeperDir;
      if (goal) awardGameWin(senderID, 20);
      return api.sendMessage(
        `⚽ Penalty Kick!\nশট: ${userDir.toUpperCase()} | গোলকিপার: ${keeperDir.toUpperCase()}\n${goal ? "🥅 GOAL!! দারুণ শট! (+20 XP)" : "🧤 SAVED! গোলকিপার ধরে ফেলেছে!"}`,
        threadID,
        messageID
      );
    }

    case "treasure": {
      const winChest = 1 + Math.floor(Math.random() * 3);
      return api.sendMessage(
        "🏴‍☠️ ৩টি গুপ্তধনের বাক্স আছে: [ 1 ] [ 2 ] [ 3 ]\nসঠিক বাক্স বেছে নিতে 1, 2 বা 3 রিপ্লাই দাও!",
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "treasure", author: senderID, winChest });
        },
        messageID
      );
    }

    case "carddraw": {
      const suits = ["♠️", "♥️", "♦️", "♣️"];
      const ranks = [
        ["2", 2], ["3", 3], ["4", 4], ["5", 5], ["6", 6], ["7", 7],
        ["8", 8], ["9", 9], ["10", 10], ["J", 11], ["Q", 12], ["K", 13], ["A", 14]
      ];
      const draw = () => ({
        suit: suits[Math.floor(Math.random() * suits.length)],
        rank: ranks[Math.floor(Math.random() * ranks.length)]
      });
      const u = draw();
      const b = draw();
      const win = u.rank[1] > b.rank[1];
      if (win) awardGameWin(senderID, 20);
      return api.sendMessage(
        `🃏 High Card Duel:\nতোমার কার্ড: ${u.rank[0]}${u.suit}\nবটের কার্ড: ${b.rank[0]}${b.suit}\n${win ? "🎉 তুমি জিতেছো! (+20 XP)" : u.rank[1] === b.rank[1] ? "🤝 সমান সমান!" : "😅 বট জিতেছে!"}`,
        threadID,
        messageID
      );
    }

    case "bingo": {
      const png = renderBingoCardPng(senderName);
      return sendTempPng(api, event, png, `🎫 ${senderName}-এর অফলাইন BINGO কার্ড রেডি!`, "bingo");
    }

    case "oddout": {
      const set = ODD_OUT_SETS[Math.floor(Math.random() * ODD_OUT_SETS.length)];
      return api.sendMessage(
        `🔍 নিচের ৪টির মধ্যে কোনটি আলাদা (Odd One Out)?\n• ${set.items.join("\n• ")}\n\n👉 আলাদা শব্দটি রিপ্লাই করো!`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "oddout", author: senderID, odd: set.odd, reason: set.reason });
        },
        messageID
      );
    }

    case "anagram": {
      if (input.includes("|")) {
        const [w1, w2] = input.split("|");
        const ok = checkAnagramPair(w1, w2);
        return api.sendMessage(
          ok ? `✅ "${w1.trim()}" এবং "${w2.trim()}" পরস্পর Anagram!` : `❌ "${w1.trim()}" এবং "${w2.trim()}" Anagram নয়।`,
          threadID,
          messageID
        );
      }
      const word = input || "MAMUNBOT";
      return api.sendMessage(`🔀 "${word}" -> Anagram Mix: ${scrambleString(word.toUpperCase())}\nতুলনা করতে: /anagram listen | silent`, threadID, messageID);
    }

    case "iqtest": {
      const q = IQ_QUESTIONS[Math.floor(Math.random() * IQ_QUESTIONS.length)];
      return api.sendMessage(
        `🧠 IQ Logic Challenge:\n${q.q}\n\n👉 সঠিক উত্তরটি রিপ্লাই করো!`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "iqtest", author: senderID, answer: q.a, hint: q.hint });
        },
        messageID
      );
    }
  }
}

async function handleGameReply(cmd, { api, event, handleReply }) {
  const { threadID, messageID, senderID, body } = event;
  if (handleReply.author && String(handleReply.author) !== String(senderID)) return;
  const text = String(body || "").trim();

  switch (cmd) {
    case "guessnum": {
      const n = parseInt(text, 10);
      if (isNaN(n) || n < 1 || n > 100) {
        return api.sendMessage("১ থেকে ১০০ এর মধ্যে একটি সংখ্যা লিখো!", threadID, messageID);
      }
      if (n === handleReply.secret) {
        awardGameWin(senderID, 40);
        return api.sendMessage(`🎉 অভিনন্দন! সঠিক সংখ্যা ছিল ${handleReply.secret}! (+40 XP)`, threadID, messageID);
      }
      const left = (handleReply.triesLeft || 1) - 1;
      if (left <= 0) {
        return api.sendMessage(`💔 সুযোগ শেষ! সঠিক সংখ্যা ছিল ${handleReply.secret}।`, threadID, messageID);
      }
      const hint = n < handleReply.secret ? "আরও বড় সংখ্যা চেষ্টা করো ⬆️" : "আরও ছোট সংখ্যা চেষ্টা করো ⬇️";
      return api.sendMessage(`${hint} (বাকি সুযোগ: ${left})`, threadID, (err, info) => {
        if (!err) pushReply(info, { ...handleReply, triesLeft: left });
      }, messageID);
    }

    case "scramble": {
      if (text.toUpperCase() === handleReply.answer) {
        awardGameWin(senderID, 30);
        return api.sendMessage(`✅ একদম সঠিক! উত্তর: ${handleReply.answer} (+30 XP)`, threadID, messageID);
      }
      return api.sendMessage(`❌ হয়নি! সঠিক উত্তর ছিল: ${handleReply.answer}`, threadID, messageID);
    }

    case "riddle": {
      const lower = text.toLowerCase();
      const matched = (handleReply.answers || []).some((a) => lower.includes(a.toLowerCase()));
      if (matched) {
        awardGameWin(senderID, 35);
        return api.sendMessage(`🎉 দারুণ! একদম সঠিক উত্তর দিয়েছো! (+35 XP)`, threadID, messageID);
      }
      return api.sendMessage(`❌ উত্তর মেলেনি। সঠিক উত্তর: ${handleReply.answers.join(" / ")}`, threadID, messageID);
    }

    case "memory": {
      const norm = text.replace(/\s+/g, "");
      if (norm === handleReply.expected) {
        awardGameWin(senderID, 30);
        return api.sendMessage("🧠 অসাধারণ স্মৃতিশক্তি! একদম সঠিক! (+30 XP)", threadID, messageID);
      }
      return api.sendMessage(`❌ উল্টো ক্রম ছিল: ${handleReply.expected}`, threadID, messageID);
    }

    case "reaction": {
      const elapsedSec = ((Date.now() - Number(handleReply.startedAt || Date.now())) / 1000).toFixed(2);
      if (text === handleReply.target) {
        awardGameWin(senderID, 35);
        return api.sendMessage(`⚡ সুপার ফাস্ট! সময় লেগেছে মাত্র ${elapsedSec} সেকেন্ড! (+35 XP)`, threadID, messageID);
      }
      return api.sendMessage(`❌ বানান মিলেনি (${elapsedSec}s)। সঠিক শব্দ ছিল: ${handleReply.target}`, threadID, messageID);
    }

    case "tictac": {
      const idx = parseInt(text, 10) - 1;
      const board = [...(handleReply.board || Array(9).fill(""))];
      if (isNaN(idx) || idx < 0 || idx > 8 || board[idx]) {
        return api.sendMessage("খালি ঘরের ১-৯ নম্বর লিখে রিপ্লাই দাও!", threadID, (err, info) => {
          if (!err) pushReply(info, { ...handleReply, board });
        }, messageID);
      }
      board[idx] = "X";
      let win = checkTicTacWinner(board);
      if (!win) {
        const empty = board.map((v, i) => (!v ? i : -1)).filter((i) => i >= 0);
        if (empty.length) {
          const pick = empty[Math.floor(Math.random() * empty.length)];
          board[pick] = "O";
          win = checkTicTacWinner(board);
        }
      }
      const statusMsg = win === "X"
        ? "🎉 তুমি (X) জিতেছো! (+40 XP)"
        : win === "O"
          ? "🤖 বট (O) জিতেছে!"
          : win === "DRAW"
            ? "🤝 খেলা ড্র হয়েছে!"
            : "১-৯ লিখে পরের চাল দাও!";
      if (win === "X") awardGameWin(senderID, 40);
      const png = renderTicTacBoardPng(board, statusMsg);
      const cacheDir = path.join(process.cwd(), "Script", "commands", "cache");
      fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `ttt_${Date.now()}_${senderID}.png`);
      fs.writeFileSync(outPath, png);
      return api.sendMessage(
        { body: statusMsg, attachment: fs.createReadStream(outPath) },
        threadID,
        (err, info) => {
          try { fs.unlinkSync(outPath); } catch {}
          if (!err && !win) pushReply(info, { name: "tictac", author: senderID, board });
        },
        messageID
      );
    }

    case "wordchain": {
      const word = text.toLowerCase().replace(/[^a-z]/g, "");
      if (!word || !word.startsWith(handleReply.needChar) || word.length < 2) {
        return api.sendMessage(`❌ '${handleReply.needChar.toUpperCase()}' দিয়ে শুরু হওয়া কমপক্ষে ২ অক্ষরের ইংরেজি শব্দ দাও!`, threadID, messageID);
      }
      if ((handleReply.used || []).includes(word)) {
        return api.sendMessage(`⚠️ "${word}" আগে ব্যবহৃত হয়েছে!`, threadID, messageID);
      }
      awardGameWin(senderID, 15);
      const nextChar = word.slice(-1);
      return api.sendMessage(
        `✅ "${word}" দারুণ! (+15 XP)\n👉 এবার '${nextChar.toUpperCase()}' দিয়ে শুরু হওয়া আরেকটি শব্দ দাও!`,
        threadID,
        (err, info) => {
          if (!err) pushReply(info, { name: "wordchain", author: senderID, needChar: nextChar, used: [...(handleReply.used || []), word] });
        },
        messageID
      );
    }

    case "treasure": {
      const choice = parseInt(text, 10);
      if (![1, 2, 3].includes(choice)) {
        return api.sendMessage("শুধু 1, 2 অথবা 3 রিপ্লাই দাও!", threadID, messageID);
      }
      if (choice === handleReply.winChest) {
        awardGameWin(senderID, 45);
        return api.sendMessage(`💎 জ্যাকপট! ${choice} নং বাক্সে স্বর্ণমুদ্রা ছিল! (+45 XP)`, threadID, messageID);
      }
      return api.sendMessage(`🕸️ খালি বাক্স! গুপ্তধন ছিল ${handleReply.winChest} নং বাক্সে।`, threadID, messageID);
    }

    case "oddout": {
      if (text.toLowerCase().includes(handleReply.odd)) {
        awardGameWin(senderID, 25);
        return api.sendMessage(`✅ একদম সঠিক! কারণ: ${handleReply.reason} (+25 XP)`, threadID, messageID);
      }
      return api.sendMessage(`❌ সঠিক উত্তর ছিল "${handleReply.odd}" — ${handleReply.reason}`, threadID, messageID);
    }

    case "iqtest": {
      if (text.toLowerCase() === String(handleReply.answer).toLowerCase()) {
        awardGameWin(senderID, 40);
        return api.sendMessage(`🧠 ব্রিলিয়ান্ট! একদম সঠিক উত্তর (${handleReply.answer})! (+40 XP)`, threadID, messageID);
      }
      return api.sendMessage(`❌ সঠিক উত্তর: ${handleReply.answer} (${handleReply.hint})`, threadID, messageID);
    }
  }
}

module.exports = { runGameCommand, handleGameReply };
