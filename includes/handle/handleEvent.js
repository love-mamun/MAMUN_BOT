module.exports = function ({ api, models, Users, Threads, Currencies }) {
	const logger = require("../../utils/log.js");
	const moment = require("moment-timezone");
	const { patchApiForGroups, trackThreadEvent } = require("../../utils/groupFix.js");
	patchApiForGroups(api);

	return async function ({ event }) {
		trackThreadEvent(event);
		const timeStart = Date.now();
		const time = moment.tz("Asia/Dhaka").format("HH:MM:ss L");
		const { userBanned, threadBanned } = global.data;
		const { events } = global.client;
		const { allowInbox, DeveloperMode } = global.config;

		let { senderID, threadID } = event;
		senderID = String(senderID);
		threadID = String(threadID);

		if (userBanned.has(senderID) || threadBanned.has(threadID) || (allowInbox === false && senderID === threadID)) {
			return;
		}

		for (const [key, value] of events.entries()) {
			if (value && value.config && Array.isArray(value.config.eventType) && value.config.eventType.includes(event.logMessageType)) {
				try {
					await value.run({ api, event, models, Users, Threads, Currencies });
					if (DeveloperMode === true) {
						logger(
							global.getText("handleEvent", "executeEvent", time, value.config.name, threadID, Date.now() - timeStart),
							"[ DEV MODE ]"
						);
					}
				} catch (error) {
					logger(global.getText("handleEvent", "eventError", value.config.name, JSON.stringify(error)), "[ ERROR ]");
				}
			}
		}
	};
};
