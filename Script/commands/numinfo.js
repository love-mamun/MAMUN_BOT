module.exports = {
  config: {
    name: "numinfo",
    credits: "Al Mamun khan",
    hasPermssion: 0,
    commandCategory: "Information",
    usages: "numinfo <phone number>",
    description: "Inspect Bangladesh & international phone carrier and country info",
    version: "2.0.0",
    cooldowns: 3
  },

  run: async function ({ api, event, args }) {
    const raw = args.join("").replace(/[\s\-()]/g, "");
    if (!raw) {
      return api.sendMessage("⚠️ দয়া করে একটি ফোন নম্বর দিন! (e.g. 017XXXXXXXX)", event.threadID, event.messageID);
    }

    let normalized = raw;
    if (normalized.startsWith("01") && normalized.length === 11) {
      normalized = "+88" + normalized;
    } else if (normalized.startsWith("8801")) {
      normalized = "+" + normalized;
    } else if (!normalized.startsWith("+")) {
      normalized = "+" + normalized;
    }

    const digits = normalized.replace(/\D/g, "");
    let country = "International / Unknown";
    let carrier = "Unknown Carrier";
    let formatValid = digits.length >= 7 && digits.length <= 15;

    if (digits.startsWith("8801") && digits.length === 13) {
      country = "Bangladesh (+880)";
      const prefix3 = digits.slice(3, 6);
      const bdCarriers = {
        "17": "Grameenphone",
        "13": "Grameenphone (Skitto / 013)",
        "19": "Banglalink",
        "14": "Banglalink (014)",
        "18": "Robi Axiata",
        "16": "Airtel Bangladesh (Robi)",
        "15": "Teletalk",
        "11": "Citycell (Legacy)"
      };
      carrier = bdCarriers[digits.slice(3, 5)] || `Bangladesh Mobile (0${prefix3})`;
    } else if (digits.startsWith("91") && digits.length === 12) {
      country = "India (+91)";
      carrier = "India Mobile Network";
    } else if (digits.startsWith("1") && digits.length === 11) {
      country = "United States / Canada (+1)";
      carrier = "NANP Carrier";
    } else if (digits.startsWith("44") && digits.length >= 11) {
      country = "United Kingdom (+44)";
      carrier = "UK Mobile/Landline";
    } else if (digits.startsWith("966")) {
      country = "Saudi Arabia (+966)";
      carrier = "KSA Network";
    } else if (digits.startsWith("971")) {
      country = "United Arab Emirates (+971)";
      carrier = "UAE Network";
    } else if (digits.startsWith("60")) {
      country = "Malaysia (+60)";
      carrier = "Malaysia Network";
    } else if (digits.startsWith("65")) {
      country = "Singapore (+65)";
      carrier = "Singapore Network";
    }

    const msg = `📱 𝗡𝗨𝗠𝗕𝗘𝗥 𝗜𝗡𝗙𝗢
• Normalized: ${normalized}
• Country: ${country}
• Operator / Network: ${carrier}
• Format Valid: ${formatValid ? "✅ Valid E.164 length" : "⚠️ Unusual length"}
• WhatsApp Link: https://wa.me/${digits}`;

    return api.sendMessage(msg, event.threadID, event.messageID);
  }
};