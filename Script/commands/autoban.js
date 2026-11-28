const moment = require("moment-timezone");

module.exports.config = {
  name: "fixspam-chuibot",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Auto-moderate abusive bot spam messages",
  commandCategory: "noprefix",
  usages: "",
  cooldowns: 0
};

const BLOCKED_PHRASES = [
  "bad bot",
  "useless bot",
  "stupid bot",
  "stupid bots",
  "bot fake",
  "spam bot"
];

module.exports.handleEvent = async ({ event, api, Users }) => {
  const { threadID, body, senderID } = event;
  if (!body || typeof body !== "string") return;
  if (senderID == api.getCurrentUserID()) return;
  if (Array.isArray(global.config.ADMINBOT) && global.config.ADMINBOT.includes(String(senderID))) return;

  const lower = body.trim().toLowerCase();
  const matched = BLOCKED_PHRASES.find((phrase) => lower === phrase);
  if (!matched) return;

  const name = (await Users.getNameUser(senderID).catch(() => senderID)) || senderID;
  const timestamp = moment.tz("Asia/Dhaka").format("HH:mm:ss L");
  const userObj = (await Users.getData(senderID).catch(() => null)) || {};
  const data = userObj.data || {};
  data.banned = 1;
  data.reason = "Abusive behavior toward the bot";
  data.dateAdded = timestamp;
  await Users.setData(senderID, { data }).catch(() => {});
  if (global.data && global.data.userBanned) {
    global.data.userBanned.set(senderID, { reason: data.reason, dateAdded: timestamp });
  }

  return api.sendMessage(
    `» Notice from Al Mamun khan (@hunterking42) «\n\n${name}, abusive language toward the bot is not permitted. Your access has been restricted.`,
    threadID
  );
};

module.exports.run = async ({ event, api }) => {
  return api.sendMessage(
    "Auto-moderation is active to keep group chats respectful and safe.",
    event.threadID,
    event.messageID
  );
};