const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { PACK_COMMANDS } = require("./offlineCommandRouter");
const { scanCommandInventory } = require("./conflicts");
const { UpgradeStore } = require("./store");
const { normalizeNetscapeCookies, buildYtDlpArgs } = require("./youtube");
const {
  playRps,
  rollDice,
  scrambleString,
  checkTicTacWinner,
  checkAnagramPair,
  renderBingoCardPng,
  renderTicTacBoardPng
} = require("./offlineGames");
const {
  ASMA_UL_HUSNA,
  getHijriDateString,
  calculateZakat,
  calculateQiblaBearing,
  renderEidCardPng
} = require("./offlineIslamic");
const {
  renderIdCardPng,
  renderWantedPosterPng,
  renderCertificatePng,
  renderBreakingNewsPng,
  renderPolaroidPng,
  renderNowPlayingPng,
  renderTerminalCardPng,
  renderAvatarFramePng,
  renderPollCardPng
} = require("./offlineCanvasCards");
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
const {
  getLevelInfo,
  makeProgressBar,
  renderXpCardPng
} = require("./offlineEconomy");

function isPng(buf) {
  return Buffer.isBuffer(buf) && buf.length > 100 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
}

test("All 100 offline commands exist, export valid config/run, and register without collisions", () => {
  assert.equal(PACK_COMMANDS.length, 100);
  const cmdDir = path.join(process.cwd(), "Script", "commands");
  const seen = new Set();

  for (const spec of PACK_COMMANDS) {
    assert.equal(seen.has(spec.name), false, `Duplicate pack command: ${spec.name}`);
    seen.add(spec.name);

    const filePath = path.join(cmdDir, `${spec.name}.js`);
    assert.equal(fs.existsSync(filePath), true, `Missing command file: ${spec.name}.js`);

    const mod = require(filePath);
    assert.equal(mod.config.name, spec.name);
    assert.equal(mod.config.commandCategory, spec.cat);
    assert.equal(typeof mod.run, "function");
    if (spec.reply) {
      assert.equal(typeof mod.handleReply, "function", `Missing handleReply for ${spec.name}`);
    }
  }

  const inv = scanCommandInventory(cmdDir, path.join(process.cwd(), "config.json"));
  assert.ok(inv.commands.length >= 413, `Expected >=413 commands, got ${inv.commands.length}`);
  const allNames = inv.commands.map((c) => c.name.toLowerCase());
  assert.equal(new Set(allNames).size, allNames.length, "All registered command names should be unique");
});

test("YouTube cookie normalizer & yt-dlp argument builder handle JSON, Netscape, Base64, and native M4A/MP4", () => {
  const jsonPayload = JSON.stringify([
    { name: "SAPISID", value: "abc123", domain: ".youtube.com", path: "/", secure: true },
    { name: "LOGIN_INFO", value: "xyz789", domain: ".youtube.com" }
  ]);
  const fromJson = normalizeNetscapeCookies(jsonPayload);
  assert.equal(fromJson.count, 2);
  assert.match(fromJson.netscapeText, /^# Netscape HTTP Cookie File/);
  assert.match(fromJson.netscapeText, /\.youtube\.com\tTRUE\t\/\tTRUE\t\d+\tSAPISID\tabc123/);

  const b64 = Buffer.from(jsonPayload, "utf8").toString("base64");
  const fromB64 = normalizeNetscapeCookies(b64);
  assert.equal(fromB64.count, 2);

  const audioArgs = buildYtDlpArgs({
    targetUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    mode: "audio",
    clientProfile: "android,ios",
    outTemplate: "/tmp/out.%(ext)s",
    ffmpeg: null,
    preferTranscode: false
  });
  assert.equal(audioArgs.includes("-x"), false, "Native M4A should not invoke -x transcode without ffmpeg");
  assert.ok(audioArgs.includes("youtube:player_client=android,ios"));

  const videoArgs = buildYtDlpArgs({
    targetUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    mode: "video",
    clientProfile: "tv_embedded,web_safari",
    outTemplate: "/tmp/out.%(ext)s",
    cookieArgs: ["--cookies", "/tmp/c.txt"]
  });
  assert.ok(videoArgs.includes("--cookies"));
  assert.ok(videoArgs.includes("youtube:player_client=tv_embedded,web_safari"));
});

test("UpgradeStore persists YouTube cookie metadata safely and updates offline user profiles", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mamun_store_test_"));
  try {
    const store = new UpgradeStore(path.join(tmpDir, "upgrade_state.json"));
    store.setYoutubeCookies("# Netscape HTTP Cookie File\n.youtube.com\tTRUE\t/\tTRUE\t1800000000\tSID\ttest", 1);
    const meta = store.getYoutubeCookieMeta();
    assert.equal(meta.configured, true);
    assert.equal(meta.count, 1);
    assert.equal(Boolean(store.getYoutubeCookieText()), true);

    store.clearYoutubeCookies();
    assert.equal(store.getYoutubeCookieMeta().configured, false);

    const updated = store.updateOfflineProfile("user_1", (p) => {
      p.tasbih += 33;
      p.bank += 500;
      p.xp += 120;
      return p;
    });
    assert.equal(updated.tasbih, 33);
    assert.equal(updated.bank, 500);
    assert.equal(updated.xp, 120);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("Offline games, Islamic, dev tools, economy, and Canvas card helpers produce valid outputs", async () => {
  const rps = playRps("rock");
  assert.equal(rps.ok, true);
  assert.ok(["win", "lose", "draw"].includes(rps.outcome));

  const dice = rollDice("3d6");
  assert.equal(dice.rolls.length, 3);
  assert.ok(dice.total >= 3 && dice.total <= 18);

  assert.equal(scrambleString("MESSENGER").length, 9);
  assert.equal(checkTicTacWinner(["X", "X", "X", "", "", "", "", "", ""]), "X");
  assert.equal(checkAnagramPair("Listen", "Silent"), true);
  assert.equal(isPng(renderBingoCardPng("Mamun")), true);
  assert.equal(isPng(renderTicTacBoardPng(["X", "", "O", "", "X", "", "", "", ""])), true);

  assert.ok(ASMA_UL_HUSNA.length >= 38);
  assert.ok(getHijriDateString().hijri.length > 3);
  assert.equal(calculateZakat(100000, 85000).zakatDue, 2500);
  assert.equal(calculateZakat(50000, 85000).eligible, false);
  const qibla = calculateQiblaBearing(23.8103, 90.4125);
  assert.ok(qibla.bearing > 260 && qibla.bearing < 290);
  assert.equal(isPng(renderEidCardPng("Friends", "Mamun")), true);

  assert.equal(toRoman(2026), "MMXXVI");
  assert.equal(fromRoman("MMXXVI"), 2026);
  assert.equal(convertUnits(100, "c", "f"), 212);
  assert.equal(calculateBmi(70, 175).category, "Normal");
  assert.ok(calculateEmi(100000, 10, 12).emi > 8000);
  assert.equal(decodeMorse(encodeMorse("SOS 123")), "SOS 123");
  assert.equal(caesarShift("Hello", 3), "Khoor");
  assert.equal(hashText("sha256", "mamun").digest.length, 64);
  assert.equal(generateStrongPassword(20).length, 20);
  assert.equal(isPng(renderColorCardPng("#0284c7").png), true);

  assert.equal(getLevelInfo(200).level, 3);
  assert.equal(makeProgressBar(50, 10).length, 10);

  const cards = await Promise.all([
    renderIdCardPng({ uid: "", name: "Mamun", role: "Founder", level: 5 }),
    renderWantedPosterPng({ uid: "", name: "Friend", reason: "TOO FAST" }),
    renderCertificatePng({ uid: "", name: "Mamun", reason: "Built 100 Commands" }),
    renderBreakingNewsPng({ uid: "", headline: "All 100 Offline Commands Live!" }),
    renderPolaroidPng({ uid: "", name: "Friends", caption: "Dhaka" }),
    renderNowPlayingPng({ uid: "", song: "Nasheed", artist: "Artist" }),
    renderTerminalCardPng({ code: "npm test" }),
    renderAvatarFramePng({ uid: "", name: "Mamun", theme: "royal" }),
    renderPollCardPng({ question: "Best Pack?", options: [{ label: "Games", count: 20 }] }),
    renderXpCardPng({ uid: "user_xp", name: "Mamun", wallet: 500 })
  ]);
  for (const buf of cards) {
    assert.equal(isPng(buf), true);
  }
});
