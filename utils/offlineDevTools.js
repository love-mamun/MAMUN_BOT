const crypto = require("crypto");
const { createCanvas } = require("canvas");

const MORSE_MAP = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-",
  5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----."
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

function toRoman(num) {
  const n = Math.floor(Number(num));
  if (!Number.isFinite(n) || n < 1 || n > 3999) return null;
  const table = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
  ];
  let rem = n;
  let out = "";
  for (const [val, sym] of table) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

function fromRoman(str) {
  const s = String(str || "").trim().toUpperCase();
  if (!/^[IVXLCDM]+$/.test(s)) return null;
  const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = vals[s[i]];
    const next = vals[s[i + 1]] || 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}

function convertUnits(value, fromUnit, toUnit) {
  const v = Number(value);
  if (!Number.isFinite(v)) return null;
  const f = String(fromUnit || "").toLowerCase();
  const t = String(toUnit || "").toLowerCase();

  // Temperature
  if (["c", "f", "k"].includes(f) && ["c", "f", "k"].includes(t)) {
    const c = f === "c" ? v : f === "f" ? ((v - 32) * 5) / 9 : v - 273.15;
    const out = t === "c" ? c : t === "f" ? (c * 9) / 5 + 32 : c + 273.15;
    return Number(out.toFixed(4));
  }

  const lengthFactors = { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 };
  if (lengthFactors[f] && lengthFactors[t]) {
    return Number(((v * lengthFactors[f]) / lengthFactors[t]).toFixed(4));
  }

  const weightFactors = { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.02834952 };
  if (weightFactors[f] && weightFactors[t]) {
    return Number(((v * weightFactors[f]) / weightFactors[t]).toFixed(4));
  }

  return null;
}

function calculateBmi(weightKg, heightCm) {
  const w = Number(weightKg);
  const hCm = Number(heightCm);
  if (!Number.isFinite(w) || !Number.isFinite(hCm) || w <= 0 || hCm <= 0) return null;
  const hM = hCm / 100;
  const bmi = w / (hM * hM);
  let category = "Normal";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi >= 25 && bmi < 30) category = "Overweight";
  else if (bmi >= 30) category = "Obese";
  return { bmi: Number(bmi.toFixed(1)), category };
}

function calculateEmi(principal, annualRatePct, months) {
  const P = Number(principal);
  const r = Number(annualRatePct) / 12 / 100;
  const n = Math.floor(Number(months));
  if (!Number.isFinite(P) || !Number.isFinite(r) || !Number.isFinite(n) || P <= 0 || n <= 0) return null;
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPay = emi * n;
  return {
    emi: Number(emi.toFixed(2)),
    totalPay: Number(totalPay.toFixed(2)),
    totalInterest: Number((totalPay - P).toFixed(2))
  };
}

function encodeMorse(text) {
  return String(text || "")
    .toUpperCase()
    .split(/\s+/)
    .map((word) => word.split("").map((ch) => MORSE_MAP[ch] || ch).join(" "))
    .join(" / ");
}

function decodeMorse(morse) {
  return String(morse || "")
    .trim()
    .split(/\s*\/\s*/)
    .map((word) => word.trim().split(/\s+/).map((tok) => MORSE_REV[tok] || tok).join(""))
    .join(" ");
}

function caesarShift(text, shift = 3) {
  const s = ((Math.floor(Number(shift) || 0) % 26) + 26) % 26;
  return String(text || "").replace(/[a-z]/gi, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

function hashText(algo = "sha256", input = "") {
  const supported = ["sha256", "sha512", "md5", "sha1"];
  const chosen = supported.includes(String(algo).toLowerCase()) ? String(algo).toLowerCase() : "sha256";
  return { algo: chosen, digest: crypto.createHash(chosen).update(String(input || ""), "utf8").digest("hex") };
}

function generateStrongPassword(length = 16) {
  const len = Math.min(64, Math.max(8, parseInt(length, 10) || 16));
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*-_";
  const bytes = crypto.randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function renderColorCardPng(hexRaw = "#0284c7") {
  const cleanHex = String(hexRaw || "#0284c7").trim().replace(/^#?/, "#");
  const validHex = /^#[0-9a-fA-F]{6}$/.test(cleanHex) ? cleanHex : "#0284c7";
  const r = parseInt(validHex.slice(1, 3), 16);
  const g = parseInt(validHex.slice(3, 5), 16);
  const b = parseInt(validHex.slice(5, 7), 16);

  const canvas = createCanvas(720, 420);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 720, 420);
  ctx.fillStyle = validHex;
  ctx.beginPath();
  ctx.roundRect(36, 36, 648, 220, 18);
  ctx.fill();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 36px Monospace";
  ctx.fillText(validHex.toUpperCase(), 36, 316);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "22px Monospace";
  ctx.fillText(`RGB(${r}, ${g}, ${b})`, 36, 356);
  ctx.fillText("MAMUN_BOT Color Preview", 36, 392);
  return { png: canvas.toBuffer("image/png"), hex: validHex.toUpperCase(), rgb: `rgb(${r}, ${g}, ${b})` };
}

module.exports = {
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
};
