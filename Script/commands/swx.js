const crypto = require("crypto");

module.exports.config = {
  name: "swx",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Horse color racing mini-game",
  commandCategory: "Game",
  usages: "[black|red|yellow|blue|pink|purple] [amount]",
  cooldowns: 5
};

const HORSES = [
  { key: "black", aliases: ["black", "đen", "kalo"], label: "Black Horse 🖤" },
  { key: "red", aliases: ["red", "đỏ", "lal"], label: "Red Horse ❤️" },
  { key: "yellow", aliases: ["yellow", "vàng", "holud"], label: "Yellow Horse 💛" },
  { key: "blue", aliases: ["blue", "xanh", "nil"], label: "Blue Horse 💙" },
  { key: "pink", aliases: ["pink", "hồng", "golapi"], label: "Pink Horse 🩷" },
  { key: "purple", aliases: ["purple", "tím", "beguni"], label: "Purple Horse 💜" }
];

module.exports.run = async ({ api, event, args, Currencies }) => {
  const { threadID, messageID, senderID } = event;
  const pickRaw = String(args[0] || "").trim().toLowerCase();
  const picked = HORSES.find((h) => h.aliases.includes(pickRaw));

  if (!picked) {
    return api.sendMessage(
      "🐎 Choose a horse color & bet amount:\nColors: black, red, yellow, blue, pink, purple\nExample: swx red 200",
      threadID,
      messageID
    );
  }

  const bet = parseInt(args[1], 10);
  if (Number.isNaN(bet) || bet < 100) {
    return api.sendMessage("❌ Minimum bet is $100 (e.g. swx red 200).", threadID, messageID);
  }

  const dataMoney = await Currencies.getData(senderID);
  const moneyUser = Number(dataMoney?.money || 0);
  if (moneyUser < bet) {
    return api.sendMessage(`❌ Insufficient balance ($${moneyUser} available).`, threadID, messageID);
  }

  const winner = HORSES[crypto.randomInt(0, HORSES.length)];
  if (winner.key === picked.key) {
    const payout = bet * 2;
    await Currencies.increaseMoney(senderID, payout);
    return api.sendMessage(
      `🏆 Your ${picked.label} finished 1st!\n💵 You won +$${payout}!`,
      threadID,
      messageID
    );
  }

  await Currencies.decreaseMoney(senderID, bet);
  return api.sendMessage(
    `🏇 ${winner.label} finished 1st ahead of your ${picked.label}.\n💸 You lost -$${bet}.`,
    threadID,
    messageID
  );
};
