const { GoogleGenAI, Type } = require("@google/genai");

let cachedClient = null;
const threadHistories = new Map();

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return cachedClient;
}

function buildLanguageGuidance(langMode = "auto") {
  if (langMode === "bn") {
    return "Always reply clearly and naturally in Bengali (বাংলা).";
  }
  if (langMode === "en") {
    return "Always reply clearly and concisely in English.";
  }
  return "Detect the user's language (Bengali script বাংলা, Banglish, or English) and reply naturally in that matching language. If unclear, respond bilingually in Bengali and English.";
}

function formatGeminiError(err) {
  const msg = String((err && err.message) || err || "Unknown Gemini error");
  if (msg.includes("GEMINI_API_KEY")) {
    return "⚠️ GEMINI_API_KEY সেট করা নেই। অনুগ্রহ করে Settings > Secrets বা Render Env-এ কী যোগ করুন।\n(GEMINI_API_KEY is not set.)";
  }
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return "⏳ AI অনুরোধের সীমা পূর্ণ হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন।\n(AI rate limit reached. Please retry shortly.)";
  }
  if (msg.includes("403") || msg.includes("400") || msg.includes("API_KEY")) {
    return "⚠️ Gemini API কী যাচাই করতে ব্যর্থ হয়েছে। Settings > Secrets থেকে কী যাচাই করুন।\n(Check GEMINI_API_KEY configuration.)";
  }
  return `⚠️ AI উত্তর তৈরি করতে সমস্যা হয়েছে: ${msg}`;
}

async function askGemini({ prompt, threadId = "global", langMode = "auto", imageParts = [] } = {}) {
  const ai = getGeminiClient();
  const cleanPrompt = String(prompt || "").trim();
  const tid = String(threadId);
  const history = threadHistories.get(tid) || [];

  const systemInstruction = [
    "You are MAMUN_BOT, a friendly, accurate Messenger assistant created by Al Mamun khan (@hunterking42).",
    buildLanguageGuidance(langMode),
    "Keep responses concise and easy to read on Facebook Messenger (under 1500 characters unless asked for detail)."
  ].join(" ");

  const parts = [];
  for (const img of imageParts) {
    if (img && img.data && img.mimeType) {
      parts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data
        }
      });
    }
  }

  const contextLines = history.slice(-6).map((turn) => `${turn.role === "user" ? "User" : "Assistant"}: ${turn.text}`);
  const finalPrompt = contextLines.length > 0
    ? `Recent conversation:\n${contextLines.join("\n")}\n\nUser: ${cleanPrompt || "Describe or analyze the attached image."}`
    : (cleanPrompt || "Describe or analyze the attached image.");

  parts.push({ text: finalPrompt });

  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: parts.length === 1 ? parts[0].text : { parts },
    config: {
      systemInstruction
    }
  });

  const text = (response.text || "").trim() || "দুঃখিত, কোনো উত্তর তৈরি করা যায়নি। (No response generated.)";

  history.push({ role: "user", text: cleanPrompt || "[Image]" });
  history.push({ role: "model", text });
  threadHistories.set(tid, history.slice(-8));

  return text;
}

function clearThreadHistory(threadId) {
  return threadHistories.delete(String(threadId));
}

async function transcribeVoice({ audioBase64, mimeType = "audio/mp4", langMode = "auto" } = {}) {
  const ai = getGeminiClient();
  const instruction =
    langMode === "bn"
      ? "Transcribe this voice message accurately in Bengali (বাংলা) or original spoken words, then give a 1-sentence Bengali summary."
      : "Transcribe this voice message accurately (supporting Bengali বাংলা, Banglish, and English). Provide the transcript clearly, and if long, add a brief 1-line summary.";

  const response = await ai.models.generateContent({
    model: "gemini-3.5-transcribe",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: audioBase64
          }
        },
        { text: instruction }
      ]
    }
  });

  return (response.text || "").trim();
}

async function generateVoiceReply({ text, voiceName = "Kore", style = "Clear, warm, natural voice" } = {}) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash-lite-tts",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: String(text || "").slice(0, 600),
            speechMetadata: {
              style
            }
          }
        ]
      }
    ],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName }
        }
      }
    }
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error("TTS model returned no audio data.");
  }
  return Buffer.from(base64Audio, "base64");
}

async function scoreModerationSafety({ text } = {}) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: `Analyze this group chat message for severe harassment, hate speech, phishing scams, or malicious spam (allow casual friendly banter/jokes): "${String(text || "").slice(0, 500)}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          flagged: { type: Type.BOOLEAN, description: "True only if severely abusive, scam, or harmful." },
          category: { type: Type.STRING, description: "safe, harassment, scam, hate, or spam" },
          severity: { type: Type.STRING, description: "low, medium, or high" },
          reasonBn: { type: Type.STRING, description: "Short reason in Bengali" },
          reasonEn: { type: Type.STRING, description: "Short reason in English" }
        }
      }
    }
  });

  try {
    return JSON.parse((response.text || "{}").trim());
  } catch {
    return { flagged: false, category: "safe", severity: "low", reasonBn: "", reasonEn: "" };
  }
}

module.exports = {
  getGeminiClient,
  askGemini,
  clearThreadHistory,
  transcribeVoice,
  generateVoiceReply,
  scoreModerationSafety,
  formatGeminiError
};
