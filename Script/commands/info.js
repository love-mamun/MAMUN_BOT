const fs = require("fs-extra");
const path = require("path");
const { getBrandBannerPath, renderFallbackCard } = require("../../utils/canvasTemplates");

module.exports.config = {
  name: "info",
  version: "1.3.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "🥰আসসালামু আলাইকুম 🥰",
  commandCategory: "For users",
  hide: true,
  usages: "",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, Threads }) {
  const { threadID, messageID } = event;
  const { commands } = global.client;
  const PREFIX = global.config.PREFIX || "/";
  const namebot = global.config.BOTNAME || "Al Mamun khan (@hunterking42)";
  const threadDataObj = (await Threads.getData(String(threadID)).catch(() => null)) || {};
  const threadSetting = threadDataObj.data || {};
  const prefix = Object.prototype.hasOwnProperty.call(threadSetting, "PREFIX")
    ? threadSetting.PREFIX
    : PREFIX;

  const dateNow = Date.now();
  const time = process.uptime();
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = Math.floor(time % 60);

  const body = `🍀----আসসালামু আলাইকুম----🍀

┏━━•❅•••❈•••❈•••❅•━━┓
「 ${namebot} 」
┗━━•❅•••❈•••❈•••❅•━━┛

↓↓ 𝗥𝗢𝗕𝗢𝗧 𝗦𝗬𝗦𝗧𝗘𝗠 𝗜𝗡𝗙𝗢 ↓↓
» 𝗣𝗿𝗲𝗳𝗶𝘅 𝘀𝘆𝘀𝘁𝗲𝗺: ${PREFIX}
» 𝗣𝗿𝗲𝗳𝗶𝘅 𝗯𝗼𝘅: ${prefix}
» 𝗧𝗼𝘁𝗮𝗹 𝗠𝗼𝗱𝘂𝗹𝗲𝘀: ${commands.size}
» 𝗣𝗶𝗻𝗴: ${Date.now() - dateNow}ms

↓↓ 𝗥𝗢𝗕𝗢𝗧 𝗢𝗪𝗡𝗘𝗥 𝗜𝗡𝗙𝗢 ↓↓
𝗡𝗔𝗠𝗘 : Al Mamun khan
𝗙𝗮𝗰𝗲𝗯𝗼𝗼𝗸 : @hunterking42
𝗢𝘄𝗻𝗲𝗿 𝗜𝗱 𝗹𝗶𝗻𝗸 : https://www.facebook.com/hunterking42

----↓↓ 𝙍𝙤𝙗𝙤𝙩 𝙖𝙘𝙩𝙞𝙫𝙚 𝙩𝙞𝙢𝙚 ↓↓----
${hours}h : ${minutes}m : ${seconds}s

» 𝗧𝗢𝗧𝗔𝗟 𝗨𝗦𝗘𝗥𝗦: ${(global.data.allUserID || []).length}
» 𝗧𝗢𝗧𝗔𝗟 𝗚𝗥𝗢𝗨𝗣: ${(global.data.allThreadID || []).length}

Thanks for using Al Mamun khan Bot (@hunterking42)`;

  const bannerPath = getBrandBannerPath();
  if (bannerPath) {
    return api.sendMessage(
      { body, attachment: fs.createReadStream(bannerPath) },
      threadID,
      messageID
    );
  }

  const cacheDir = path.join(__dirname, "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const tmpPath = path.join(cacheDir, `info_${Date.now()}.png`);
  try {
    const buf = await renderFallbackCard({
      title: namebot,
      subtitle: "System & Owner Info • @hunterking42",
      body: `Prefix: ${prefix} | Modules: ${commands.size}\nUsers: ${(global.data.allUserID || []).length} | Groups: ${(global.data.allThreadID || []).length}\nUptime: ${hours}h ${minutes}m ${seconds}s`
    });
    fs.writeFileSync(tmpPath, buf);
    return api.sendMessage(
      { body, attachment: fs.createReadStream(tmpPath) },
      threadID,
      () => { try { fs.unlinkSync(tmpPath); } catch {} },
      messageID
    );
  } catch {
    return api.sendMessage(body, threadID, messageID);
  }
};
