const axios = require("axios");
const { generateReply } = require("../../utils/gemini");

const NSFW_BLOCK = /\b(porn|xxx|hentai|nsfw|nude|sex|sexy|fuck|bitch|slut|whore|dick|cock|pussy|boobs|vagina|penis|চোদ|মাগী|খানকি|রেন্ডি|বেশ্যা)\b/i;

let cachedBaseUrl = null;
let cachedAt = 0;

const baseApiUrl = async () => {
  if (cachedBaseUrl && Date.now() - cachedAt < 10 * 60 * 1000) return cachedBaseUrl;
  const base = await axios.get(
    "https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json",
    { timeout: 6000 }
  );
  cachedBaseUrl = base.data?.api || null;
  cachedAt = Date.now();
  return cachedBaseUrl;
};

async function fallbackChatReply(text) {
  try {
    const ai = await generateReply({
      prompt: `Reply warmly and briefly in natural Bangla/Banglish like a friendly Messenger companion. User said: "${text}"`,
      maxTokens: 120
    });
    if (ai) return ai;
  } catch {}
  return "আমি এখানেই আছি! বলো কী সাহায্য করতে পারি? 😊";
}

module.exports.config = {
  name: "baby",
  version: "7.0.0",
  credits: "Al Mamun khan",
  cooldowns: 1,
  hasPermssion: 0,
  description: "Friendly bilingual interactive chatbot",
  commandCategory: "chat",
  category: "chat",
  usePrefix: true,
  prefix: true,
  usages: "[message] | teach [msg] - [reply1, reply2] | remove [msg] | list | edit [msg] - [newReply]"
};

module.exports.run = async function ({ api, event, args, Users }) {
  const { threadID, messageID, senderID } = event;
  const raw = args.join(" ").trim();
  const dipto = raw.toLowerCase();

  if (NSFW_BLOCK.test(raw)) {
    return api.sendMessage("⚠️ 18+ or abusive content is not allowed.", threadID, messageID);
  }

  if (!args[0]) {
    const ran = ["Bolo bondhu! 😊", "Humm, sunsi — bolo!", "Type: baby hi"];
    return api.sendMessage(ran[Math.floor(Math.random() * ran.length)], threadID, messageID);
  }

  try {
    const apiBase = await baseApiUrl();
    if (!apiBase) throw new Error("Baby API unavailable");
    const link = `${apiBase}/baby`;

    if (args[0] === "remove") {
      const fina = dipto.replace(/^remove\s+/, "");
      const respons = await axios.get(`${link}?remove=${encodeURIComponent(fina)}&senderID=${senderID}`, { timeout: 8000 });
      return api.sendMessage(respons.data?.message || "Removed.", threadID, messageID);
    }

    if (args[0] === "rm" && dipto.includes("-")) {
      const [fi, f] = dipto.replace(/^rm\s+/, "").split(" - ");
      const respons = await axios.get(`${link}?remove=${encodeURIComponent(fi || "")}&index=${encodeURIComponent(f || "")}`, { timeout: 8000 });
      return api.sendMessage(respons.data?.message || "Removed.", threadID, messageID);
    }

    if (args[0] === "list") {
      const res = await axios.get(`${link}?list=all`, { timeout: 8000 });
      if (args[1] === "all" && Array.isArray(res.data?.teacher?.teacherList)) {
        const teachers = await Promise.all(
          res.data.teacher.teacherList.slice(0, 25).map(async (item) => {
            const number = Object.keys(item)[0];
            const value = item[number];
            const name = (await Users.getName(number).catch(() => "Unknown")) || "Unknown";
            return { name, value };
          })
        );
        teachers.sort((a, b) => b.value - a.value);
        const output = teachers.map((t, idx) => `${idx + 1}. ${t.name}: ${t.value}`).join("\n");
        return api.sendMessage(`Total Teach = ${res.data.length || teachers.length}\n\n👑 Top Teachers:\n${output}`, threadID, messageID);
      }
      return api.sendMessage(`Total Teach = ${res.data?.length || 0}`, threadID, messageID);
    }

    if (args[0] === "msg" || args[0] === "message") {
      const target = dipto.replace(/^(msg|message)\s+/, "");
      const respo = await axios.get(`${link}?list=${encodeURIComponent(target)}`, { timeout: 8000 });
      return api.sendMessage(`Message ${target} = ${respo.data?.data || "Not found"}`, threadID, messageID);
    }

    if (args[0] === "edit") {
      const parts = dipto.replace(/^edit\s+/, "").split(" - ");
      const targetMsg = (parts[0] || "").trim();
      const replacement = (parts[1] || "").trim();
      if (!targetMsg || replacement.length < 2) {
        return api.sendMessage("❌ Invalid format! Use: baby edit [Message] - [NewReply]", threadID, messageID);
      }
      const res = await axios.get(`${link}?edit=${encodeURIComponent(targetMsg)}&replace=${encodeURIComponent(replacement)}`, { timeout: 8000 });
      return api.sendMessage(`Updated: ${res.data?.message || "Done"}`, threadID, messageID);
    }

    if (args[0] === "teach") {
      const parts = dipto.split(" - ");
      const command = (parts[1] || "").trim();
      if (command.length < 2) {
        return api.sendMessage("❌ Invalid format! Use: baby teach [Message] - [Reply1, Reply2]", threadID, messageID);
      }
      if (args[1] === "react") {
        const final = (parts[0] || "").replace(/^teach\s+react\s+/, "").trim();
        const re = await axios.get(`${link}?teach=${encodeURIComponent(final)}&react=${encodeURIComponent(command)}`, { timeout: 8000 });
        return api.sendMessage(`✅ Reactions added: ${re.data?.message || "OK"}`, threadID, messageID);
      }
      const final = (parts[0] || "").replace(/^teach\s+/, "").trim();
      const keyParam = args[1] === "amar" ? "&key=intro" : "";
      const re = await axios.get(`${link}?teach=${encodeURIComponent(final)}&reply=${encodeURIComponent(command)}&senderID=${senderID}${keyParam}`, { timeout: 8000 });
      const teacherId = re.data?.teacher;
      const name = teacherId ? (await Users.getName(teacherId).catch(() => "Unknown")) : "Unknown";
      return api.sendMessage(`✅ Replies added: ${re.data?.message || "OK"}\nTeacher: ${name}`, threadID, messageID);
    }

    const replyData = (await axios.get(`${link}?text=${encodeURIComponent(dipto)}&senderID=${senderID}&font=1`, { timeout: 8000 })).data;
    const replyText = replyData?.reply || (await fallbackChatReply(raw));
    return api.sendMessage(
      replyText,
      threadID,
      (error, info) => {
        if (!error && info) {
          global.client.handleReply.push({
            name: this.config.name,
            type: "reply",
            messageID: info.messageID,
            author: senderID
          });
        }
      },
      messageID
    );
  } catch {
    const replyText = await fallbackChatReply(raw);
    return api.sendMessage(replyText, threadID, messageID);
  }
};

module.exports.handleReply = async function ({ api, event }) {
  try {
    if (event.type !== "message_reply" || !event.body) return;
    const reply = event.body.trim();
    if (!reply || !isNaN(reply)) return;
    if (NSFW_BLOCK.test(reply)) return;

    let replyText;
    try {
      const apiBase = await baseApiUrl();
      if (apiBase) {
        const res = await axios.get(`${apiBase}/baby?text=${encodeURIComponent(reply.toLowerCase())}&senderID=${event.senderID}&font=1`, { timeout: 8000 });
        replyText = res.data?.reply;
      }
    } catch {}
    if (!replyText) replyText = await fallbackChatReply(reply);

    return api.sendMessage(
      replyText,
      event.threadID,
      (error, info) => {
        if (!error && info) {
          global.client.handleReply.push({
            name: this.config.name,
            type: "reply",
            messageID: info.messageID,
            author: event.senderID
          });
        }
      },
      event.messageID
    );
  } catch {}
};

module.exports.handleEvent = async function ({ api, event }) {
  try {
    const body = event.body ? event.body.trim() : "";
    const lower = body.toLowerCase();
    if (!(lower.startsWith("baby") || lower.startsWith("bby"))) return;
    if (NSFW_BLOCK.test(lower)) return;

    const arr = body.replace(/^\S+\s*/, "").trim();
    if (!arr) {
      return api.sendMessage(
        "হুম বলো বন্ধু, আমি শুনছি 😊",
        event.threadID,
        (error, info) => {
          if (!error && info) {
            global.client.handleReply.push({
              name: this.config.name,
              type: "reply",
              messageID: info.messageID,
              author: event.senderID
            });
          }
        },
        event.messageID
      );
    }

    let replyText;
    try {
      const apiBase = await baseApiUrl();
      if (apiBase) {
        const res = await axios.get(`${apiBase}/baby?text=${encodeURIComponent(arr.toLowerCase())}&senderID=${event.senderID}&font=1`, { timeout: 8000 });
        replyText = res.data?.reply;
      }
    } catch {}
    if (!replyText) replyText = await fallbackChatReply(arr);

    return api.sendMessage(
      replyText,
      event.threadID,
      (error, info) => {
        if (!error && info) {
          global.client.handleReply.push({
            name: this.config.name,
            type: "reply",
            messageID: info.messageID,
            author: event.senderID
          });
        }
      },
      event.messageID
    );
  } catch {}
};