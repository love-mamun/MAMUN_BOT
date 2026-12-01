const axios = require("axios");

module.exports.config = {
  name: "mlstalk",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Lookup Mobile Legends player nickname",
  usages: "[userID] | [zoneID]",
  commandCategory: "utility",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  const { threadID, messageID } = event;
  const raw = args.join(" ").trim();
  if (!raw || !raw.includes("|")) {
    return api.sendMessage("Format: mlstalk <userID> | <serverID>\nExample: mlstalk 12345678 | 2001", threadID, messageID);
  }

  const [userId, serverId] = raw.split("|").map((s) => s.trim());
  if (!/^\d+$/.test(userId) || !/^\d+$/.test(serverId)) {
    return api.sendMessage("Both userID and serverID must be numeric.", threadID, messageID);
  }

  try {
    const res = await axios.get(`https://api.isan.eu.org/nickname/ml?id=${encodeURIComponent(userId)}&zone=${encodeURIComponent(serverId)}`, { timeout: 8000 });
    const name = res.data?.name || res.data?.result?.userName;
    if (!name) {
      return api.sendMessage(`No Mobile Legends player found for ID ${userId} (${serverId}).`, threadID, messageID);
    }
    return api.sendMessage(`🎮 MLBB Player\n• ID: ${userId} (${serverId})\n• Nickname: ${name}`, threadID, messageID);
  } catch {
    return api.sendMessage("Could not fetch MLBB player info right now. Please check ID/zone and try again.", threadID, messageID);
  }
};