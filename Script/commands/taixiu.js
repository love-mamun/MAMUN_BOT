const crypto = require("crypto");
const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");

function drawDie(ctx, x, y, size, value) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 16);
  ctx.fill();
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.stroke();

  const pips = {
    1: [[0.5, 0.5]],
    2: [[0.28, 0.28], [0.72, 0.72]],
    3: [[0.28, 0.28], [0.5, 0.5], [0.72, 0.72]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
    5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
    6: [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]]
  }[value];

  ctx.fillStyle = value === 1 ? "#dc2626" : "#0f172a";
  for (const [px, py] of pips) {
    ctx.beginPath();
    ctx.arc(x + px * size, y + py * size, size * 0.095, 0, Math.PI * 2);
    ctx.fill();
  }
}

module.exports.config = {
  name: "taixiu",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Play Tai Xiu (Big / Small 3-Dice Game)",
  commandCategory: "Game",
  usages: "[big|small|tai|xiu] [amount|all]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies }) {
  const { senderID, messageID, threadID } = event;
  const rawChoice = String(args[0] || "").trim().toLowerCase();

  let betSide = null;
  if (["tài", "tai", "big", "b", "boro"].includes(rawChoice)) betSide = "tai";
  else if (["xỉu", "xiu", "small", "s", "choto"].includes(rawChoice)) betSide = "xiu";

  if (!betSide) {
    return api.sendMessage(
      "🎲 Usage: taixiu <big/small | tai/xiu> <amount | all>\nউদাহরণ: taixiu big 100",
      threadID,
      messageID
    );
  }

  const dataMoney = await Currencies.getData(senderID);
  const moneyUser = Number(dataMoney?.money || 0);
  const rawBet = String(args[1] || "50").trim().toLowerCase();
  const money = rawBet === "all" ? moneyUser : parseInt(rawBet, 10);

  if (Number.isNaN(money) || money < 50) {
    return api.sendMessage("❌ Minimum bet is $50.", threadID, messageID);
  }
  if (moneyUser < money) {
    return api.sendMessage(`❌ Insufficient balance ($${moneyUser} available).`, threadID, messageID);
  }

  const dice = [crypto.randomInt(1, 7), crypto.randomInt(1, 7), crypto.randomInt(1, 7)];
  const total = dice[0] + dice[1] + dice[2];
  const isTriple = dice[0] === dice[1] && dice[1] === dice[2];
  const outcome = isTriple ? "triple" : total >= 11 ? "tai" : "xiu";
  const outcomeLabel = isTriple ? "Triple (House)" : outcome === "tai" ? "Big (Tài)" : "Small (Xỉu)";
  const won = outcome === betSide;

  if (won) await Currencies.increaseMoney(senderID, money);
  else await Currencies.decreaseMoney(senderID, money);

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const outPath = path.join(cacheDir, `taixiu_${senderID}_${Date.now()}.png`);

  const canvas = createCanvas(720, 320);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 720, 320);

  ctx.fillStyle = won ? "#10b981" : "#f43f5e";
  ctx.fillRect(0, 0, 720, 8);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 28px Sans";
  ctx.textAlign = "center";
  ctx.fillText(won ? "🎉 YOU WIN!" : "🎲 BETTER LUCK NEXT TIME", 360, 54);

  drawDie(ctx, 135, 92, 120, dice[0]);
  drawDie(ctx, 300, 92, 120, dice[1]);
  drawDie(ctx, 465, 92, 120, dice[2]);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 22px Sans";
  ctx.fillText(`Dice: [${dice.join(" - ")}] · Total: ${total} · ${outcomeLabel}`, 360, 260);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px Sans";
  ctx.fillText("Al Mamun khan (@hunterking42)", 360, 294);

  fs.writeFileSync(outPath, canvas.toBuffer("image/png"));

  return api.sendMessage(
    {
      body: won
        ? `🎉 WON +$${money}!\n🎲 Dice: ${dice.join(" + ")} = ${total} (${outcomeLabel})`
        : `💸 LOST -$${money}\n🎲 Dice: ${dice.join(" + ")} = ${total} (${outcomeLabel})`,
      attachment: fs.createReadStream(outPath)
    },
    threadID,
    () => { try { fs.unlinkSync(outPath); } catch {} },
    messageID
  );
};