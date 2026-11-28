const axios = require("axios");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

module.exports.config = {
  name: "install",
  version: "1.1.0",
  hasPermssion: 2,
  credits: "Al Mamun khan",
  usePrefix: true,
  description: "Create a new JS command file from provided code, with syntax checking.",
  commandCategory: "utility",
  usages: "[file name] [code]",
  cooldowns: 5
};

module.exports.run = async ({ args, api, event }) => {
  try {
    const fileName = args[0];
    const code = args.slice(1).join(" ");
    if (!fileName || !code) {
      return api.sendMessage("⚠️ Please provide both a .js filename and code.", event.threadID, event.messageID);
    }
    if (fileName.includes("..") || fileName.includes("/") || fileName.includes("\\") || path.isAbsolute(fileName)) {
      return api.sendMessage("❌ Invalid file name.", event.threadID, event.messageID);
    }
    if (!fileName.endsWith(".js")) {
      return api.sendMessage("⚠️ Only .js files are allowed.", event.threadID, event.messageID);
    }

    let finalCode = code;
    if (/^https?:\/\/[^\s]+$/i.test(code.trim())) {
      if (!code.trim().startsWith("https://trustedsource.com/")) {
        return api.sendMessage("❌ External code links must come from an approved trusted source.", event.threadID, event.messageID);
      }
      const res = await axios.get(code.trim(), { timeout: 10000 });
      finalCode = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
    }

    try {
      new vm.Script(finalCode);
    } catch (syntaxErr) {
      return api.sendMessage(`❌ Syntax Error: ${syntaxErr.message}`, event.threadID, event.messageID);
    }

    const filePath = path.join(__dirname, fileName);
    if (fs.existsSync(filePath)) {
      return api.sendMessage("⚠️ A command file with this name already exists.", event.threadID, event.messageID);
    }

    fs.writeFileSync(filePath, finalCode, "utf-8");
    return api.sendMessage(`✅ Command file created: ${fileName}`, event.threadID, event.messageID);
  } catch (err) {
    return api.sendMessage(`❌ Failed to install command: ${err.message}`, event.threadID, event.messageID);
  }
};
