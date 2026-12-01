const fs = require("fs");
const path = require("path");
const {
  toRoman,
  fromRoman,
  convertUnits,
  calculateBmi,
  calculateEmi,
  encodeMorse,
  decodeMorse,
  caesarShift,
  hashText,
  generateStrongPassword,
  renderColorCardPng
} = require("./offlineDevTools");

async function runDevCommand(cmd, { api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const input = args.join(" ").trim();

  switch (cmd) {
    case "jsonfmt": {
      if (!input) return api.sendMessage("🧩 ব্যবহার: /jsonfmt {\"a\":1,\"b\":[2,3]}", threadID, messageID);
      try {
        const parsed = JSON.parse(input);
        return api.sendMessage(`✅ Valid JSON:\n${JSON.stringify(parsed, null, 2).slice(0, 1500)}`, threadID, messageID);
      } catch (err) {
        return api.sendMessage(`❌ Invalid JSON: ${err.message}`, threadID, messageID);
      }
    }

    case "base64": {
      const mode = (args[0] || "").toLowerCase();
      const payload = args.slice(1).join(" ");
      if (!["encode", "decode"].includes(mode) || !payload) {
        return api.sendMessage("🔐 ব্যবহার: /base64 encode <text> অথবা /base64 decode <b64>", threadID, messageID);
      }
      if (mode === "encode") {
        return api.sendMessage(`Base64 Encoded:\n${Buffer.from(payload, "utf8").toString("base64")}`, threadID, messageID);
      }
      return api.sendMessage(`Base64 Decoded:\n${Buffer.from(payload, "base64").toString("utf8")}`, threadID, messageID);
    }

    case "urlencode": {
      const mode = (args[0] || "").toLowerCase();
      const payload = args.slice(1).join(" ");
      if (!["encode", "decode"].includes(mode) || !payload) {
        return api.sendMessage("🌐 ব্যবহার: /urlencode encode <text> অথবা /urlencode decode <text>", threadID, messageID);
      }
      try {
        const out = mode === "encode" ? encodeURIComponent(payload) : decodeURIComponent(payload);
        return api.sendMessage(`URL ${mode}:\n${out}`, threadID, messageID);
      } catch {
        return api.sendMessage("❌ Invalid percent-encoded text.", threadID, messageID);
      }
    }

    case "hashgen": {
      const algo = (args[0] || "sha256").toLowerCase();
      const payload = ["sha256", "sha512", "md5", "sha1"].includes(algo) ? args.slice(1).join(" ") : input;
      if (!payload) return api.sendMessage("🔑 ব্যবহার: /hashgen [sha256|md5|sha512] <text>", threadID, messageID);
      const res = hashText(["sha256", "sha512", "md5", "sha1"].includes(algo) ? algo : "sha256", payload);
      return api.sendMessage(`🔒 ${res.algo.toUpperCase()} Hash:\n${res.digest}`, threadID, messageID);
    }

    case "passgen": {
      const pwd = generateStrongPassword(args[0] || 16);
      return api.sendMessage(`🛡️ Strong Password (${pwd.length} chars):\n${pwd}`, threadID, messageID);
    }

    case "regextest": {
      if (!input.includes("|")) {
        return api.sendMessage("🔎 ব্যবহার: /regextest /^hello/i | Hello World", threadID, messageID);
      }
      const [patRaw, ...rest] = input.split("|");
      const targetText = rest.join("|").trim();
      const trimmedPat = patRaw.trim();
      const m = trimmedPat.match(/^\/(.+)\/([gimsuy]*)$/);
      try {
        const re = m ? new RegExp(m[1], m[2]) : new RegExp(trimmedPat, "g");
        if (m && m[1].length > 80) return api.sendMessage("⚠️ Pattern too long.", threadID, messageID);
        const matches = targetText.match(re);
        return api.sendMessage(
          matches
            ? `✅ Matched (${matches.length}):\n${matches.slice(0, 8).join(", ")}`
            : "❌ কোনো ম্যাচ পাওয়া যায়নি (No match found).",
          threadID,
          messageID
        );
      } catch (err) {
        return api.sendMessage(`❌ Invalid Regex: ${err.message}`, threadID, messageID);
      }
    }

    case "roman": {
      if (!input) return api.sendMessage("🏛️ ব্যবহার: /roman 2026 অথবা /roman MMXXVI", threadID, messageID);
      if (/^\d+$/.test(input)) {
        const r = toRoman(parseInt(input, 10));
        return api.sendMessage(r ? `🏛️ ${input} = ${r}` : "❌ ১ থেকে ৩৯৯৯ এর মধ্যে সংখ্যা দিন।", threadID, messageID);
      }
      const n = fromRoman(input);
      return api.sendMessage(n ? `🏛️ ${input.toUpperCase()} = ${n}` : "❌ সঠিক রোমান সংখ্যা দিন।", threadID, messageID);
    }

    case "baseconv": {
      const num = parseInt(args[0], parseInt(args[1], 10) || 10);
      if (isNaN(num) || num < 0) {
        return api.sendMessage("🔢 ব্যবহার: /baseconv <number> [inputBase 2|8|10|16]\nউদাহরণ: /baseconv 255 10", threadID, messageID);
      }
      return api.sendMessage(
        `🔢 Number Base Conversion (${num}):\n• Binary (2): ${num.toString(2)}\n• Octal (8): ${num.toString(8)}\n• Decimal (10): ${num.toString(10)}\n• Hex (16): 0x${num.toString(16).toUpperCase()}`,
        threadID,
        messageID
      );
    }

    case "bmi": {
      const res = calculateBmi(args[0], args[1]);
      if (!res) return api.sendMessage("⚖️ ব্যবহার: /bmi <ওজন_kg> <উচ্চতা_cm>\nউদাহরণ: /bmi 68 172", threadID, messageID);
      return api.sendMessage(`⚖️ BMI ফলাফল:\n• BMI: ${res.bmi}\n• অবস্থা (Category): ${res.category}`, threadID, messageID);
    }

    case "agecalc": {
      const dob = new Date(`${args[0]}T00:00:00Z`);
      if (!args[0] || isNaN(dob.getTime())) {
        return api.sendMessage("🎂 ব্যবহার: /agecalc YYYY-MM-DD\nউদাহরণ: /agecalc 2002-05-15", threadID, messageID);
      }
      const now = new Date();
      let years = now.getUTCFullYear() - dob.getUTCFullYear();
      let months = now.getUTCMonth() - dob.getUTCMonth();
      let days = now.getUTCDate() - dob.getUTCDate();
      if (days < 0) { months -= 1; days += 30; }
      if (months < 0) { years -= 1; months += 12; }
      const totalDays = Math.floor((now.getTime() - dob.getTime()) / 86400000);
      return api.sendMessage(
        `🎂 বয়স হিসাব (${args[0]}):\n• বয়স: ${years} বছর ${months} মাস ${days} দিন\n• মোট দিন: ${totalDays.toLocaleString()} দিন`,
        threadID,
        messageID
      );
    }

    case "unitconv": {
      const out = convertUnits(args[0], args[1], args[2]);
      if (out === null) {
        return api.sendMessage("📏 ব্যবহার: /unitconv <value> <from> <to>\nসাপোর্ট: m/km/cm/mi/ft/in, kg/g/lb/oz, c/f/k", threadID, messageID);
      }
      return api.sendMessage(`📏 ${args[0]} ${args[1]} = ${out} ${args[2]}`, threadID, messageID);
    }

    case "emicalc": {
      const res = calculateEmi(args[0], args[1], args[2]);
      if (!res) return api.sendMessage("🏦 ব্যবহার: /emicalc <ঋণ_পরিমাণ> <বার্ষিক_সুদ%> <মাস>\nউদাহরণ: /emicalc 100000 9 12", threadID, messageID);
      return api.sendMessage(
        `🏦 EMI হিসাব:\n• মাসিক কিস্তি (Monthly EMI): ${res.emi}\n• মোট সুদ (Interest): ${res.totalInterest}\n• সর্বমোট পরিশোধ: ${res.totalPay}`,
        threadID,
        messageID
      );
    }

    case "splitbill": {
      const total = parseFloat(args[0]);
      const people = parseInt(args[1], 10);
      const tip = parseFloat(args[2] || "0") || 0;
      if (isNaN(total) || isNaN(people) || total <= 0 || people <= 0) {
        return api.sendMessage("🧾 ব্যবহার: /splitbill <মোট_বিল> <জনসংখ্যা> [টিপস%]\nউদাহরণ: /splitbill 1200 4 10", threadID, messageID);
      }
      const grand = total * (1 + tip / 100);
      const perPerson = (grand / people).toFixed(2);
      return api.sendMessage(
        `🧾 বিল ভাগাভাগি (Bill Splitter):\n• মূল বিল: ${total} | টিপস: ${tip}%\n• সর্বমোট: ${grand.toFixed(2)}\n• জনপ্রতি (Per person): ${perPerson}`,
        threadID,
        messageID
      );
    }

    case "pomodoro": {
      const mins = Math.min(60, Math.max(5, parseInt(args[0], 10) || 25));
      const task = args.slice(isNaN(parseInt(args[0], 10)) ? 0 : 1).join(" ").trim() || "Deep Focus Session";
      return api.sendMessage(
        `⏱️ পোমোডোরো সেশন শুরু (Pomodoro Planner):\n• কাজ (Task): ${task}\n• ফোকাস সময়: ${mins} মিনিট\n• বিরতি: ৫ মিনিট\n\nফোকাস ধরে রাখো! সময় শেষ হলে /remind দিয়ে অ্যালার্ট সেট করতে পারো।`,
        threadID,
        messageID
      );
    }

    case "countdown": {
      const target = new Date(`${args[0]}T00:00:00Z`);
      if (!args[0] || isNaN(target.getTime())) {
        return api.sendMessage("⏳ ব্যবহার: /countdown YYYY-MM-DD [ইভেন্ট নাম]\nউদাহরণ: /countdown 2027-01-01 New Year", threadID, messageID);
      }
      const label = args.slice(1).join(" ").trim() || args[0];
      const diffMs = target.getTime() - Date.now();
      const days = Math.ceil(diffMs / 86400000);
      return api.sendMessage(
        days >= 0
          ? `⏳ "${label}" আসতে বাকি আছে: ${days} দিন!`
          : `📅 "${label}" হয়ে গেছে ${Math.abs(days)} দিন আগে।`,
        threadID,
        messageID
      );
    }

    case "wordcount": {
      if (!input) return api.sendMessage("📝 ব্যবহার: /wordcount <যেকোনো লেখা>", threadID, messageID);
      const words = input.split(/\s+/).filter(Boolean).length;
      const chars = input.length;
      const noSpace = input.replace(/\s+/g, "").length;
      return api.sendMessage(
        `📝 Text Stats:\n• শব্দ (Words): ${words}\n• অক্ষর (Characters): ${chars}\n• স্পেস ছাড়া: ${noSpace}\n• পড়তে আনুমানিক সময়: ~${Math.max(1, Math.ceil(words / 200))} মিনিট`,
        threadID,
        messageID
      );
    }

    case "morse": {
      const mode = (args[0] || "").toLowerCase();
      const payload = args.slice(1).join(" ");
      if (!["encode", "decode"].includes(mode) || !payload) {
        return api.sendMessage("📡 ব্যবহার: /morse encode HELLO অথবা /morse decode .... . .-.. .-.. ---", threadID, messageID);
      }
      const out = mode === "encode" ? encodeMorse(payload) : decodeMorse(payload);
      return api.sendMessage(`📡 Morse (${mode}):\n${out}`, threadID, messageID);
    }

    case "cipher": {
      const shift = parseInt(args[0], 10);
      const text = isNaN(shift) ? input : args.slice(1).join(" ");
      const s = isNaN(shift) ? 13 : shift;
      if (!text) return api.sendMessage("🕵️ ব্যবহার: /cipher [shift=13] <text>", threadID, messageID);
      return api.sendMessage(`🕵️ Caesar Cipher (Shift ${s}):\n${caesarShift(text, s)}`, threadID, messageID);
    }

    case "colorcard": {
      const { png, hex, rgb } = renderColorCardPng(args[0] || "#0284c7");
      const cacheDir = path.join(process.cwd(), "Script", "commands", "cache");
      fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `color_${Date.now()}_${senderID}.png`);
      fs.writeFileSync(outPath, png);
      return api.sendMessage(
        { body: `🎨 Color Preview: ${hex} · ${rgb}`, attachment: fs.createReadStream(outPath) },
        threadID,
        () => { try { fs.unlinkSync(outPath); } catch {} },
        messageID
      );
    }

    case "worldclock": {
      const now = new Date();
      const zones = [
        ["🇧🇩 Dhaka", "Asia/Dhaka"],
        ["🇸🇦 Makkah", "Asia/Riyadh"],
        ["🇦🇪 Dubai", "Asia/Dubai"],
        ["🇬🇧 London", "Europe/London"],
        ["🇺🇸 New York", "America/New_York"],
        ["🇯🇵 Tokyo", "Asia/Tokyo"]
      ];
      const lines = zones.map(([lbl, tz]) => {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          hour: "2-digit",
          minute: "2-digit",
          weekday: "short",
          hour12: true
        }).format(now);
        return `${lbl}: ${formatted}`;
      });
      return api.sendMessage(`🕰️ বিশ্ব ঘড়ি (Offline World Clock):\n\n${lines.join("\n")}`, threadID, messageID);
    }
  }
}

module.exports = { runDevCommand };
