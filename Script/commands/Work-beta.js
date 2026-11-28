module.exports.config = {
  name: "job",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Choose a shift and earn coins",
  commandCategory: "Economy",
  cooldowns: 5,
  envConfig: {
    cooldownTime: 5000
  }
};

module.exports.languages = {
  en: {
    cooldown: "You're done for now, come back later: %1 minute(s) %2 second(s)."
  }
};

module.exports.handleReply = async ({ event, api, handleReply, Currencies }) => {
  const { threadID, messageID, senderID } = event;
  if (handleReply.author && handleReply.author !== senderID) return;
  const currencyData = (await Currencies.getData(senderID).catch(() => null)) || {};
  const data = currencyData.data || {};

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rewards = {
    1: { pay: Math.floor(Math.random() * 401) + 200, jobs: ["assistant manager", "hotel receptionist", "power plant technician", "kitchen chef", "assembly operator"] },
    2: { pay: Math.floor(Math.random() * 601) + 200, jobs: ["plumber", "AC technician", "delivery courier", "computer repair specialist", "tour guide", "customer support agent"] },
    3: { pay: Math.floor(Math.random() * 501) + 200, jobs: ["refinery engineer", "pipeline inspector", "solar field technician", "energy auditor"] },
    4: { pay: Math.floor(Math.random() * 601) + 200, jobs: ["iron ore", "copper ore", "quartz crystal", "bauxite ore"] },
    5: { pay: Math.floor(Math.random() * 501) + 250, jobs: ["granite", "limestone", "coal seam", "emerald crystal", "silver vein"] },
    6: { pay: Math.floor(Math.random() * 701) + 250, jobs: ["web app prototype", "mobile UI redesign", "video editing project", "data cleanup task", "brand logo suite"] }
  };

  const choice = parseInt(String(event.body || "").trim(), 10);
  if (isNaN(choice) || choice < 1 || choice > 6) {
    return api.sendMessage("⚡️ Please reply with a valid option number between 1 and 6.", threadID, messageID);
  }

  const chosen = rewards[choice];
  const taskName = pick(chosen.jobs);
  try { api.unsendMessage(handleReply.messageID); } catch {}

  const messages = {
    1: `⚡️ You worked as a ${taskName} in the industrial zone and earned ${chosen.pay}$`,
    2: `⚡️ You worked as a ${taskName} in the service sector and earned ${chosen.pay}$`,
    3: `⚡️ You completed a shift as ${taskName} at the energy station and earned ${chosen.pay}$`,
    4: `⚡️ You mined ${taskName} and earned ${chosen.pay}$`,
    5: `⚡️ You excavated ${taskName} and earned ${chosen.pay}$`,
    6: `⚡️ You delivered a freelance ${taskName} and earned ${chosen.pay}$`
  };

  await Currencies.increaseMoney(senderID, chosen.pay);
  data.work2Time = Date.now();
  await Currencies.setData(senderID, { data });
  return api.sendMessage(messages[choice], threadID, messageID);
};

module.exports.run = async ({ event, api, Currencies, getText }) => {
  const { threadID, messageID, senderID } = event;
  const cooldown = (global.configModule[this.config.name] && global.configModule[this.config.name].cooldownTime) || 5000;
  const currencyData = (await Currencies.getData(senderID).catch(() => null)) || {};
  const data = currencyData.data || {};

  if (data.work2Time && cooldown - (Date.now() - data.work2Time) > 0) {
    const time = cooldown - (Date.now() - data.work2Time);
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    return api.sendMessage(
      getText("cooldown", minutes, seconds < 10 ? "0" + seconds : seconds),
      threadID,
      messageID
    );
  }

  return api.sendMessage(
    "💼 Coin Earn Job Center\n\n1. Industrial Zone\n2. Service Sector\n3. Energy Station\n4. Ore Mining\n5. Quarry Excavation\n6. Freelance Studio\n\n⚡️ Reply to this message with a number (1-6) to start!",
    threadID,
    (error, info) => {
      if (error || !info) return;
      global.client.handleReply.push({
        type: "choosee",
        name: this.config.name,
        author: senderID,
        messageID: info.messageID
      });
    },
    messageID
  );
};