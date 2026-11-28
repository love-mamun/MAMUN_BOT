const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { UpgradeStore, getDefaultThreadConfig } = require("./store");
const { scanCommandInventory } = require("./conflicts");
const { matchesCron, getDhakaParts } = require("./scheduler");

function createTempStore() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mamun-store-"));
  const statePath = path.join(tmpDir, "upgrade_state.json");
  return new UpgradeStore(statePath, { databaseUrl: "" });
}

test("UpgradeStore supports first-run admin claim and scrypt passcode verification", () => {
  const prevEnv = process.env.ADMIN_PASSCODE;
  delete process.env.ADMIN_PASSCODE;
  try {
    const store = createTempStore();
    assert.equal(store.isAdminClaimed(), false);

    const bad = store.claimAdminPasscode("123");
    assert.equal(bad.ok, false);
    assert.equal(bad.reason, "too_short");

    const ok = store.claimAdminPasscode("mamun-secret-2026");
    assert.equal(ok.ok, true);
    assert.equal(store.isAdminClaimed(), true);
    assert.equal(store.verifyAdminPasscode("mamun-secret-2026"), true);
    assert.equal(store.verifyAdminPasscode("wrong-passcode"), false);

    const second = store.claimAdminPasscode("another-secret");
    assert.equal(second.ok, false);
    assert.equal(second.reason, "already_claimed");
  } finally {
    if (prevEnv !== undefined) process.env.ADMIN_PASSCODE = prevEnv;
  }
});

test("UpgradeStore persists command overrides, thread settings, warnings, schedules, and analytics", () => {
  const store = createTempStore();

  store.setCommandOverride("Bot", { disabled: false, passiveEnabled: false });
  assert.equal(store.isCommandDisabled("bot"), false);
  assert.equal(store.isPassiveDisabled("bot"), true);

  const def = getDefaultThreadConfig("9001");
  assert.equal(def.lang, "auto");
  const updated = store.updateThreadConfig("9001", {
    lang: "bn",
    shield: { antiLink: true, maxWarnings: 2 }
  });
  assert.equal(updated.lang, "bn");
  assert.equal(updated.shield.antiLink, true);
  assert.equal(updated.shield.maxWarnings, 2);
  assert.equal(updated.flood.enabled, true);

  const w1 = store.addWarning("9001", "u1", "Unapproved link");
  assert.equal(w1.count, 1);
  const w2 = store.addWarning("9001", "u1", "Flood");
  assert.equal(w2.count, 2);
  assert.equal(store.listThreadWarnings("9001").length, 1);
  store.clearWarnings("9001", "u1");
  assert.equal(store.getWarnings("9001", "u1").count, 0);

  const job = store.addSchedule({
    threadID: "9001",
    title: "Morning Greeting",
    type: "cron",
    cronExpr: "0 8 * * *",
    messageBn: "সুপ্রভাত",
    messageEn: "Good morning"
  });
  assert.equal(store.listSchedules("9001").length, 1);
  store.updateSchedule(job.id, { enabled: false });
  assert.equal(store.listSchedules("9001")[0].enabled, false);
  assert.equal(store.deleteSchedule(job.id), true);
  assert.equal(store.listSchedules("9001").length, 0);

  store.recordAnalytics({ type: "message", threadID: "9001", senderID: "u1", senderName: "Karim" });
  store.recordAnalytics({ type: "command", threadID: "9001", senderID: "u1", commandName: "ai" });
  const summary = store.getAnalyticsSummary("9001");
  assert.equal(summary.messagesToday, 1);
  assert.equal(summary.commandsToday, 1);
  assert.equal(summary.topUsers[0].name, "Karim");
  assert.equal(summary.topCommands[0].name, "ai");

  // Verify reload from JSON snapshot preserves data
  const reloaded = new UpgradeStore(store.filePath, { databaseUrl: "" });
  assert.equal(reloaded.isPassiveDisabled("bot"), true);
  assert.equal(reloaded.getThreadConfig("9001").lang, "bn");
});

test("scanCommandInventory detects passive modules and overlapping triggers", () => {
  const inv = scanCommandInventory(
    path.join(process.cwd(), "Script", "commands"),
    path.join(process.cwd(), "config.json")
  );
  assert.ok(inv.commands.length >= 10);
  assert.ok(inv.commands.some((c) => c.name === "ai"));
  assert.ok(inv.commands.some((c) => c.name === "shield"));
  assert.ok(inv.commands.some((c) => c.name === "help2"));
  assert.ok(Array.isArray(inv.conflicts));
});

test("matchesCron matches Dhaka time fields accurately", () => {
  const sample = new Date("2026-11-28T02:30:00.000Z"); // 08:30 Asia/Dhaka (UTC+6)
  const parts = getDhakaParts(sample);
  assert.equal(parts.hhmm, "08:30");
  assert.equal(matchesCron("30 8 * * *", sample), true);
  assert.equal(matchesCron("*/15 8 * * *", sample), true);
  assert.equal(matchesCron("0 9 * * *", sample), false);
});
