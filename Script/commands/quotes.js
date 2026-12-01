const axios = require("axios");

const FALLBACK_ANIME_QUOTES = [
  { quote: "If you don't take risks, you can't create a future.", character: "Monkey D. Luffy", anime: "One Piece" },
  { quote: "Hard work is worthless for those that don't believe in themselves.", character: "Naruto Uzumaki", anime: "Naruto" },
  { quote: "Whatever you lose, you'll find it again. But what you throw away you'll never get back.", character: "Kenshin Himura", anime: "Rurouni Kenshin" },
  { quote: "A lesson without pain is meaningless.", character: "Edward Elric", anime: "Fullmetal Alchemist: Brotherhood" },
  { quote: "Push through the pain. Giving up hurts more.", character: "Vegeta", anime: "Dragon Ball Z" },
  { quote: "Knowing what it feels like to be in pain is why we try to be kind to others.", character: "Jiraiya", anime: "Naruto Shippuden" },
  { quote: "The world isn't perfect. But it's there for us, doing the best it can.", character: "Roy Mustang", anime: "Fullmetal Alchemist" },
  { quote: "Stand up and walk. Keep moving forward. You've got two good legs.", character: "Edward Elric", anime: "Fullmetal Alchemist" }
];

module.exports.config = {
  name: "quotes",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Random Anime & Inspirational Quotes",
  commandCategory: "Text",
  usages: "quotes",
  cooldowns: 2
};

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID } = event;
  try {
    const res = await axios.get("https://api.popcat.xyz/quote", { timeout: 5000 });
    if (res.data && res.data.quote) {
      return api.sendMessage(`"${res.data.quote}"`, threadID, messageID);
    }
  } catch {}

  const picked = FALLBACK_ANIME_QUOTES[Math.floor(Math.random() * FALLBACK_ANIME_QUOTES.length)];
  return api.sendMessage(
    `"${picked.quote}"\n\n— ${picked.character} (${picked.anime})`,
    threadID,
    messageID
  );
};