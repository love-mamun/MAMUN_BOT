const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { fetchImageBuffer, createMonogramAvatarBuffer } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "coupledp",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Matching anime couple display pictures",
  commandCategory: "image",
  usages: "coupledp",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID } = event;
  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const p1 = path.join(cacheDir, `cdp1_${Date.now()}.png`);
  const p2 = path.join(cacheDir, `cdp2_${Date.now()}.png`);

  try {
    let url1 = null;
    let url2 = null;
    try {
      const apis = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json", { timeout: 6000 });
      const base = apis.data && apis.data.api;
      if (base) {
        const res = await axios.get(`${base}/cdp`, { timeout: 8000 });
        url1 = res.data?.male || res.data?.boy || res.data?.img1 || null;
        url2 = res.data?.female || res.data?.girl || res.data?.img2 || null;
      }
    } catch {}

    if (!url1 || !url2) {
      const seed = Date.now();
      url1 = `https://image.pollinations.ai/prompt/${encodeURIComponent("cute anime boy portrait cherry blossom aesthetic matching icon")}?width=512&height=512&seed=${seed}&nologo=true&safe=true`;
      url2 = `https://image.pollinations.ai/prompt/${encodeURIComponent("cute anime girl portrait cherry blossom aesthetic matching icon")}?width=512&height=512&seed=${seed}&nologo=true&safe=true`;
    }

    let buf1;
    let buf2;
    try {
      [buf1, buf2] = await Promise.all([fetchImageBuffer(url1), fetchImageBuffer(url2)]);
    } catch {
      buf1 = createMonogramAvatarBuffer("H", 512, "#0284c7");
      buf2 = createMonogramAvatarBuffer("S", 512, "#db2777");
    }

    fs.writeFileSync(p1, buf1);
    fs.writeFileSync(p2, buf2);

    return api.sendMessage(
      {
        body: "💞 Here is your matching Couple DP!",
        attachment: [fs.createReadStream(p1), fs.createReadStream(p2)]
      },
      threadID,
      () => {
        try { fs.unlinkSync(p1); } catch {}
        try { fs.unlinkSync(p2); } catch {}
      },
      messageID
    );
  } catch (error) {
    return api.sendMessage(`Could not load Couple DP: ${error.message}`, threadID, messageID);
  }
};
