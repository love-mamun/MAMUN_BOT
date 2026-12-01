const fs = require("fs");
const path = require("path");

const KNOWN_PASSIVE_TRIGGERS = {
  bot: ["bot", "obot", "বট", "mamun", "al mamun", "@hunterking42", "help", "tnx", "thanks"],
  salam: ["আসসালামু আলাইকুম", "assalamualaikum", "assalamu alaikum", "salam"],
  cbto: ["mamun", "al mamun", "@hunterking42", "admin"],
  hi: ["hi", "hello", "hlw", "hey"],
  help: ["help"],
  prefix: ["prefix"],
  baby: ["baby", "bby", "jan", "janu"]
};

function scanCommandInventory(commandsDir = path.join(process.cwd(), "Script", "commands"), configPath = path.join(process.cwd(), "config.json")) {
  let disabledList = [];
  try {
    if (fs.existsSync(configPath)) {
      const cfg = JSON.parse(fs.readFileSync(configPath, "utf8"));
      if (Array.isArray(cfg.commandDisabled)) {
        disabledList = cfg.commandDisabled;
      }
    }
  } catch {
    // ignore
  }

  const commands = [];
  const passiveEvents = [];
  const keywordMap = new Map();

  if (!fs.existsSync(commandsDir)) {
    return { commands, passiveEvents, conflicts: [] };
  }

  const files = fs.readdirSync(commandsDir).filter((f) => f.endsWith(".js") && !f.includes("example"));
  for (const file of files) {
    if (disabledList.includes(file)) continue;
    const fullPath = path.join(commandsDir, file);
    let src = "";
    try {
      src = fs.readFileSync(fullPath, "utf8");
    } catch {
      continue;
    }

    const cfgIdx = src.search(/module\.exports\.config\s*=|exports\.config\s*=/);
    const cfgSlice = cfgIdx >= 0 ? src.slice(cfgIdx, cfgIdx + 1200) : src;

    const nameMatch = cfgSlice.match(/['"]?\bname['"]?\s*:\s*["'`]([^"'`]+)["'`]/);
    const catMatch = cfgSlice.match(/['"]?\bcommandCategory['"]?\s*:\s*["'`]([^"'`]+)["'`]/);
    const descMatch = cfgSlice.match(/['"]?\bdescription['"]?\s*:\s*["'`]([^"'`\n]{1,120})["'`]/);
    const permMatch = cfgSlice.match(/['"]?\bhasPermssion['"]?\s*:\s*(\d+|0x[0-9a-f]+)/i);

    const baseName = file.replace(/\.js$/, "");
    const cmdName = (nameMatch ? nameMatch[1] : baseName).trim();
    const hasPassive = /module\.exports\.handleEvent|exports\.handleEvent|\.handleEvent\s*=/.test(src);

    const entry = {
      file,
      name: cmdName,
      category: catMatch ? catMatch[1] : "General",
      description: descMatch ? descMatch[1] : "",
      hasPermssion: permMatch ? Number(permMatch[1]) : 0,
      hasPassive
    };
    commands.push(entry);

    if (hasPassive) {
      passiveEvents.push(entry);
      const key = baseName.toLowerCase();
      const keywords = KNOWN_PASSIVE_TRIGGERS[key] || [];
      for (const kw of keywords) {
        if (!keywordMap.has(kw)) keywordMap.set(kw, []);
        keywordMap.get(kw).push({ file, name: cmdName });
      }
    }
  }

  const conflicts = [];
  for (const [keyword, owners] of keywordMap.entries()) {
    if (owners.length > 1) {
      conflicts.push({
        keyword,
        modules: owners,
        recommendationBn: `"${keyword}" শব্দে একাধিক প্যাসিভ লিসেনার (${owners.map((o) => o.file).join(", ")}) একসাথে রিপ্লাই দেয় — ডুপ্লিকেট এড়াতে একটি বন্ধ রাখুন।`,
        recommendationEn: `Multiple passive listeners (${owners.map((o) => o.file).join(", ")}) reply to "${keyword}". Disable one to avoid duplicate replies.`
      });
    }
  }

  return {
    commands: commands.sort((a, b) => a.name.localeCompare(b.name)),
    passiveEvents: passiveEvents.sort((a, b) => a.name.localeCompare(b.name)),
    conflicts
  };
}

module.exports = {
  scanCommandInventory,
  KNOWN_PASSIVE_TRIGGERS
};
