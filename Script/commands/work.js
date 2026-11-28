module.exports.config = {
  name: "work",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Work to earn coins!",
  commandCategory: "Entertainment",
  cooldowns: 5,
  envConfig: {
    cooldownTime: 1200000
  }
};

module.exports.languages = {
  vi: {
    cooldown: "Bạn đã làm công việc hôm nay, vui lòng quay lại sau: %1 phút %2 giây.",
    rewarded: "Bạn đã làm công việc %1 và nhận được %2$",
    job1: "bán vé số",
    job2: "sửa xe",
    job3: "lập trình",
    job4: "thiết kế đồ họa",
    job5: "đầu bếp",
    job6: "thợ xây dựng",
    job7: "tài xế công nghệ",
    job8: "chụp ảnh sự kiện",
    job9: "thợ sửa ống nước",
    job10: "streamer",
    job11: "bán hàng trực tuyến",
    job12: "quản lý cửa hàng",
    job13: "bán hoa tươi",
    job14: "dịch thuật tài liệu",
    job15: "sáng tạo nội dung"
  },
  en: {
    cooldown: "You have worked recently, please come back after: %1 minute(s) %2 second(s).",
    rewarded: "You completed the job: %1 and earned %2$.",
    job1: "Delivery rider",
    job2: "Mechanic",
    job3: "Software developer",
    job4: "Graphic designer",
    job5: "Chef",
    job6: "Civil builder",
    job7: "Ride-share driver",
    job8: "Event photographer",
    job9: "Plumber",
    job10: "Streamer",
    job11: "Online seller",
    job12: "Shop manager",
    job13: "Florist",
    job14: "Freelance translator",
    job15: "Content creator"
  }
};

module.exports.run = async ({ event, api, Currencies, getText }) => {
  const { threadID, messageID, senderID } = event;
  const cooldown = (global.configModule[this.config.name] && global.configModule[this.config.name].cooldownTime) || 1200000;
  const currencyData = (await Currencies.getData(senderID).catch(() => null)) || {};
  const data = currencyData.data || {};

  if (data.workTime && cooldown - (Date.now() - data.workTime) > 0) {
    const time = cooldown - (Date.now() - data.workTime);
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    return api.sendMessage(
      getText("cooldown", minutes, seconds < 10 ? "0" + seconds : seconds),
      threadID,
      messageID
    );
  }

  const jobs = Array.from({ length: 15 }, (_, idx) => getText(`job${idx + 1}`));
  const pickedJob = jobs[Math.floor(Math.random() * jobs.length)];
  const amount = Math.floor(Math.random() * 750) + 150;

  return api.sendMessage(getText("rewarded", pickedJob, amount), threadID, async () => {
    await Currencies.increaseMoney(senderID, amount);
    data.workTime = Date.now();
    await Currencies.setData(senderID, { data });
  }, messageID);
};