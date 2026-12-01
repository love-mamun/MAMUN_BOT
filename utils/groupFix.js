const knownGroupThreads = new Set();
const knownUserThreads = new Set();

function syncFcaCaches(tid, isGroup) {
  if (!tid || typeof global === "undefined" || !global.Fca) return;
  const fca = global.Fca;

  if (Array.isArray(fca.isThread) && Array.isArray(fca.isUser)) {
    if (isGroup) {
      const uIdx = fca.isUser.indexOf(tid);
      if (uIdx !== -1) fca.isUser.splice(uIdx, 1);
      if (!fca.isThread.includes(tid)) fca.isThread.push(tid);
    } else {
      const tIdx = fca.isThread.indexOf(tid);
      if (tIdx !== -1) fca.isThread.splice(tIdx, 1);
      if (!fca.isUser.includes(tid)) fca.isUser.push(tid);
    }
  }

  if (fca.Data && fca.Data.event) {
    try {
      fca.Data.event.isGroup = Boolean(isGroup);
    } catch {
      // ignore if frozen
    }
  }
}

function resolveEventIsGroup(event) {
  if (!event || typeof event !== "object") return null;
  if (typeof event.isGroup === "boolean") return event.isGroup;
  if (event.logMessageType && event.threadID && event.senderID && String(event.threadID) !== String(event.senderID)) {
    return true;
  }
  return null;
}

function trackThreadEvent(event) {
  if (!event || !event.threadID) return null;
  const tid = String(event.threadID);
  const isGroup = resolveEventIsGroup(event);
  if (isGroup === null) return null;

  if (isGroup) {
    knownGroupThreads.add(tid);
    knownUserThreads.delete(tid);
  } else {
    knownUserThreads.add(tid);
    knownGroupThreads.delete(tid);
  }
  syncFcaCaches(tid, isGroup);
  return isGroup;
}

function resolveThreadIsGroup(threadID, explicitIsGroup) {
  if (typeof explicitIsGroup === "boolean") return explicitIsGroup;
  if (!threadID || Array.isArray(threadID)) return explicitIsGroup;
  const tid = String(threadID);

  if (knownGroupThreads.has(tid)) return true;
  if (knownUserThreads.has(tid)) return false;

  if (typeof global !== "undefined" && global.data) {
    if (global.data.threadInfo && typeof global.data.threadInfo.has === "function" && global.data.threadInfo.has(tid)) {
      return true;
    }
    if (Array.isArray(global.data.allThreadID) && global.data.allThreadID.includes(tid)) {
      return true;
    }
  }
  return explicitIsGroup;
}

function patchApiForGroups(api) {
  if (!api || typeof api.sendMessage !== "function" || api.__mamunGroupFixApplied) {
    return api;
  }

  const origSendMessage = api.sendMessage.bind(api);
  api.sendMessage = function patchedSendMessage(msg, threadID, callback, replyToMessage, isGroup) {
    const resolvedIsGroup = resolveThreadIsGroup(threadID, isGroup);
    if (!Array.isArray(threadID) && threadID != null && typeof resolvedIsGroup === "boolean") {
      syncFcaCaches(String(threadID), resolvedIsGroup);
    }
    return origSendMessage(msg, threadID, callback, replyToMessage, resolvedIsGroup);
  };

  if (typeof api.sendTypingIndicator === "function") {
    const origTyping = api.sendTypingIndicator.bind(api);
    api.sendTypingIndicator = function patchedSendTypingIndicator(threadID, callback, isGroup) {
      const resolvedIsGroup = resolveThreadIsGroup(threadID, isGroup);
      return origTyping(threadID, callback, resolvedIsGroup);
    };
  }

  api.__mamunGroupFixApplied = true;
  return api;
}

module.exports = {
  trackThreadEvent,
  resolveThreadIsGroup,
  patchApiForGroups,
  _internals: {
    knownGroupThreads,
    knownUserThreads,
    syncFcaCaches
  }
};
