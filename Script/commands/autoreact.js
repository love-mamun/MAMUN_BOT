module.exports.config = {
  name: "autoreact",
  version: "1.2.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Auto react cleanly to greetings, emotions, and bot mentions",
  commandCategory: "No Prefix",
  usages: "[]",
  cooldowns: 0
};

module.exports.handleEvent = function ({ api, event }) {
  if (!event.body || typeof event.body !== "string") return;
  const react = event.body.toLowerCase();

  if (react.includes("soul")) {
    api.setMessageReaction("🖤", event.messageID, () => {}, true);
    return;
  }

  if (
    react.includes("love") ||
    react.includes("crush") ||
    react.includes("mamun") ||
    react.includes("@hunterking42") ||
    react.includes("morning") ||
    react.includes("night") ||
    react.includes("evening") ||
    react.includes("salam") ||
    react.includes("assalamu") ||
    react.includes("🥰") ||
    react.includes("😍") ||
    react.includes("😊")
  ) {
    api.setMessageReaction("❤️", event.messageID, () => {}, true);
    return;
  }

  if (
    react.includes("sad") ||
    react.includes("pain") ||
    react.includes("stress") ||
    react.includes("😭") ||
    react.includes("😢") ||
    react.includes("😔")
  ) {
    api.setMessageReaction("😢", event.messageID, () => {}, true);
    return;
  }

  if (react.includes("bangladesh") || react.includes("bd")) {
    api.setMessageReaction("🇧🇩", event.messageID, () => {}, true);
    return;
  }

  if (react.includes("wow") || react.includes("robot")) {
    api.setMessageReaction("😮", event.messageID, () => {}, true);
  }
};

module.exports.run = function ({ api, event }) {
  return api.sendMessage("Autoreact is active for clean greetings and emotions.", event.threadID, event.messageID);
};
