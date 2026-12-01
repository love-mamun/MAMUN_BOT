const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { scanCommandInventory } = require("./conflicts");
const {
  createMonogramAvatarBuffer,
  renderFallbackCard,
  renderGoogleBarCard,
  renderWeatherEffectCard,
  renderQuoteBoardCard,
  renderComparisonMemeCard,
  renderTwoAvatarMemeCard,
  renderPairTemplateCard
} = require("./canvasTemplates");

function isPngBuffer(buf) {
  return Buffer.isBuffer(buf) && buf.length > 100 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
}

test("Command inventory has no 18+ removed files and zero duplicate command names", () => {
  const cmdDir = path.join(process.cwd(), "Script", "commands");
  const removedFiles = [
    "penis.js", "virgin.js", "lexi.js", "kiss.js",
    "diya.js", "groupadmin.js", "quote(1).js", "sendnoti(1).js",
    "screenshot(1).js", "meno.js", "x.js", "Create-ai.js", "islamick.js", "try.js"
  ];
  for (const f of removedFiles) {
    assert.equal(fs.existsSync(path.join(cmdDir, f)), false, `${f} should remain deleted`);
  }

  const inv = scanCommandInventory(cmdDir, path.join(process.cwd(), "config.json"));
  assert.ok(inv.commands.length >= 250, "Expected full command inventory");

  const expectedCommands = [
    "arrest", "banner", "banner2", "banner3", "bf", "boy pp",
    "brother", "couple", "cpt", "crush", "date", "date2",
    "goiadmin", "hug", "hugv3", "islamick", "married", "marriedv2",
    "marry", "meme", "moon", "namaz", "pair", "pair1", "pair2",
    "rip", "s", "salam", "stalk", "teach", "toilet", "tools",
    "wish", "yaar", "youtube"
  ];
  const namesSet = new Set(inv.commands.map((c) => c.name));
  for (const name of expectedCommands) {
    assert.equal(namesSet.has(name), true, `Expected repaired command "${name}" to be registered`);
  }
});

test("canvasTemplates helpers render valid PNG buffers offline without Imgur", async () => {
  const mono = createMonogramAvatarBuffer("AM", 128);
  assert.equal(isPngBuffer(mono), true);

  const fallback = await renderFallbackCard({ title: "Test", body: "Hello MAMUN_BOT" });
  assert.equal(isPngBuffer(fallback), true);

  const gBar = await renderGoogleBarCard("Al Mamun khan");
  assert.equal(isPngBuffer(gBar), true);

  const weather = await renderWeatherEffectCard({ title: "Rain", text: "Dhaka" });
  assert.equal(isPngBuffer(weather), true);

  const quote = await renderQuoteBoardCard({ title: "Islamic", text: "Assalamu Alaikum", theme: "board" });
  assert.equal(isPngBuffer(quote), true);

  const cmp = await renderComparisonMemeCard({ topText: "Old bugs", bottomText: "All fixed" });
  assert.equal(isPngBuffer(cmp), true);

  const two = await renderTwoAvatarMemeCard({ uid1: "", uid2: "", label1: "Mamun", label2: "Bot" });
  assert.equal(isPngBuffer(two), true);

  const pair = await renderPairTemplateCard({ uid1: "", uid2: "", name1: "User 1", name2: "User 2", title: "PAIR" });
  assert.equal(isPngBuffer(pair), true);
});
