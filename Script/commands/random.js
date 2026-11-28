module.exports.config = {
  name: "random",
  version: "11.9.7",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "random love story video",
  commandCategory: "video",
  usages: "random",
  cooldowns: 30,
};

module.exports.run = async function ({ api, event }) {
  const axios = require("axios");
  const request = require("request");
  const fs = require("fs");

  const apis = await axios.get("https://raw.githubusercontent.com/shaonproject/Shaon/main/api.json");
  const videoBase = apis.data.api;
  const endpoints = [`${videoBase}/video/random`];
  const chosenUrl = endpoints[Math.floor(Math.random() * endpoints.length)];

  axios.get(chosenUrl).then((res) => {
    const count = res.data.count;
    const name = res.data.name;
    const filePath = __dirname + "/cache/random.mp4";
    const callback = function () {
      api.sendMessage(
        {
          body: `𝐒𝐏𝐀𝐘𝐒𝐇𝐄𝐀𝐋 𝐑𝐀𝐍𝐃𝐎𝐌 𝐌𝐈𝐗 \nAdded by: [${name}]\n𝚃𝙾𝚃𝙰𝙻 𝚅𝙸𝙳𝙴𝙾: ${count}...🎬\n\n｢𝐀𝐥 𝐌𝐚𝐦𝐮𝐧 𝐤𝐡𝐚𝐧 (@hunterking42)｣`,
          attachment: fs.createReadStream(filePath),
        },
        event.threadID,
        () => fs.unlinkSync(filePath),
        event.messageID
      );
    };
    request(res.data.url).pipe(fs.createWriteStream(filePath)).on("close", callback);
  });
};
