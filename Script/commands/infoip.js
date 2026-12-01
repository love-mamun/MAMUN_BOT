const axios = require("axios");

module.exports.config = {
  name: "infoip",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "Al Mamun khan",
  description: "Lookup public IP address geolocation",
  usages: "[ip address]",
  commandCategory: "utility",
  cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
  const { threadID, messageID } = event;
  const query = args.join(" ").trim();
  if (!query) {
    return api.sendMessage("Please enter a public IP address (e.g. infoip 8.8.8.8).", threadID, messageID);
  }

  try {
    let data = null;
    try {
      const res = await axios.get(`https://ipwho.is/${encodeURIComponent(query)}`, { timeout: 8000 });
      if (res.data && res.data.success !== false) {
        data = {
          ip: res.data.ip,
          country: res.data.country,
          region: res.data.region,
          city: res.data.city,
          isp: res.data.connection?.isp || res.data.connection?.org || "N/A",
          lat: res.data.latitude,
          lon: res.data.longitude
        };
      }
    } catch {}

    if (!data) {
      const res2 = await axios.get(`http://ip-api.com/json/${encodeURIComponent(query)}`, { timeout: 8000 });
      if (res2.data && res2.data.status === "success") {
        data = {
          ip: res2.data.query,
          country: res2.data.country,
          region: res2.data.regionName,
          city: res2.data.city,
          isp: res2.data.isp || "N/A",
          lat: res2.data.lat,
          lon: res2.data.lon
        };
      }
    }

    if (!data) {
      return api.sendMessage(`Could not resolve IP info for "${query}".`, threadID, messageID);
    }

    const maps = `https://www.google.com/maps?q=${data.lat},${data.lon}`;
    return api.sendMessage(
      `🌐 IP Info\n• IP: ${data.ip}\n• Country: ${data.country || "N/A"}\n• Region: ${data.region || "N/A"}\n• City: ${data.city || "N/A"}\n• ISP: ${data.isp}\n• Coordinates: ${data.lat}, ${data.lon}\n• Map: ${maps}`,
      threadID,
      messageID
    );
  } catch (err) {
    return api.sendMessage(`IP lookup failed: ${err.message}`, threadID, messageID);
  }
};