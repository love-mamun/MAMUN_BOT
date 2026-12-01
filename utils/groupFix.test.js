const test = require("node:test");
const assert = require("node:assert/strict");
const { trackThreadEvent, resolveThreadIsGroup, patchApiForGroups } = require("./groupFix");

test("trackThreadEvent and patchApiForGroups force isGroup=true for 15-digit and 1-prefixed group IDs", () => {
  const prevFca = global.Fca;
  const prevData = global.data;

  try {
    global.Fca = {
      isThread: [],
      isUser: ["1234567890123456"],
      Data: { event: new Map() }
    };
    global.data = {
      threadInfo: new Map(),
      allThreadID: []
    };

    const calls = [];
    const api = {
      sendMessage(msg, threadID, callback, replyToMessage, isGroup) {
        calls.push({ msg, threadID, callback, replyToMessage, isGroup });
      },
      sendTypingIndicator(threadID, callback, isGroup) {
        calls.push({ typing: true, threadID, callback, isGroup });
      }
    };

    patchApiForGroups(api);
    patchApiForGroups(api); // idempotent

    // Group ID starting with '1' (was wrongly in isUser)
    trackThreadEvent({ threadID: "1234567890123456", isGroup: true, senderID: "100048922626201" });
    assert.equal(global.Fca.isUser.includes("1234567890123456"), false);
    assert.equal(global.Fca.isThread.includes("1234567890123456"), true);
    assert.equal(global.Fca.Data.event.isGroup, true);

    api.sendMessage("hello group", "1234567890123456", "mid.123");
    assert.equal(calls[0].isGroup, true);
    assert.equal(calls[0].callback, "mid.123");

    // 15-digit group ID
    trackThreadEvent({ threadID: "593829104857392", isGroup: true, senderID: "100048922626201" });
    api.sendMessage("hi 15-digit group", "593829104857392");
    assert.equal(calls[1].isGroup, true);

    // 1-on-1 DM stays false
    trackThreadEvent({ threadID: "100048922626201", isGroup: false, senderID: "100048922626201" });
    assert.equal(resolveThreadIsGroup("100048922626201"), false);
    api.sendMessage("hi dm", "100048922626201", "mid.999");
    assert.equal(calls[2].isGroup, false);

    // Typing indicator also gets resolved isGroup
    api.sendTypingIndicator("1234567890123456");
    assert.equal(calls[3].typing, true);
    assert.equal(calls[3].isGroup, true);
  } finally {
    global.Fca = prevFca;
    global.data = prevData;
  }
});
