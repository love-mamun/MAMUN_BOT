const { getStore } = require("../../utils/store");

module.exports.config = {
  name: "welcomeGuard",
  eventType: ["log:subscribe"],
  version: "1.0.0",
  credits: "Al Mamun khan",
  description: "Send custom bilingual welcome rules when enabled per group"
};

module.exports.run = async function ({ api, event }) {
  const { threadID, logMessageData } = event;
  if (!logMessageData || !Array.isArray(logMessageData.addedParticipants)) return;
  const botId = api && typeof api.getCurrentUserID === "function" ? String(api.getCurrentUserID()) : "";
  const joinedHumans = logMessageData.addedParticipants.filter((p) => String(p.userFbId) !== botId);
  if (joinedHumans.length === 0) return;

  const store = getStore();
  const cfg = store.getThreadConfig(threadID);
  if (!cfg.welcome || !cfg.welcome.enabled) return;

  const names = joinedHumans.map((p) => p.fullName).filter(Boolean).join(", ") || "New Member";
  const mentions = joinedHumans
    .filter((p) => p.fullName && p.userFbId)
    .map((p) => ({ tag: p.fullName, id: p.userFbId }));

  const bn = (cfg.welcome.messageBn || "").replace(/\{name\}/g, names);
  const en = (cfg.welcome.messageEn || "").replace(/\{name\}/g, names);
  const body =
    cfg.lang === "bn"
      ? `👋 ${bn}`
      : cfg.lang === "en"
        ? `👋 ${en}`
        : `👋 ${bn}\n\n${en}`;

  return api.sendMessage({ body, mentions }, threadID);
};
