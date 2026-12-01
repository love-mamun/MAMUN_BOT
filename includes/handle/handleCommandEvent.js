module.exports = function ({ api, models, Users, Threads, Currencies }) {
	const logger = require("../../utils/log.js");
	const moment = require("moment-timezone");
	const { getStore } = require("../../utils/store.js");
	const { patchApiForGroups, trackThreadEvent } = require("../../utils/groupFix.js");
	patchApiForGroups(api);
	const store = getStore();

	function buildGetText(moduleObj, threadLang) {
		if (!moduleObj || !moduleObj.languages || typeof moduleObj.languages !== "object") {
			return () => "";
		}
		const langCode = (threadLang && threadLang !== "auto" ? threadLang : null) || global.config.language || "en";
		const langPack = moduleObj.languages[langCode] || moduleObj.languages.en || moduleObj.languages.vi || {};
		return (...args) => {
			if (!args.length) return "";
			let text = langPack[args[0]] || "";
			for (let i = args.length - 1; i > 0; i--) {
				const regEx = new RegExp(`%${i}`, "g");
				text = text.replace(regEx, args[i]);
			}
			return text;
		};
	}

	return async function ({ event }) {
		trackThreadEvent(event);
		const { allowInbox, DeveloperMode } = global.config;
		const { userBanned, threadBanned } = global.data;
		const { commands, eventRegistered } = global.client;
		let { senderID, threadID } = event;
		senderID = String(senderID);
		threadID = String(threadID);

		if (userBanned.has(senderID) || threadBanned.has(threadID) || (allowInbox === false && senderID === threadID)) {
			return;
		}

		if (event.body || (Array.isArray(event.attachments) && event.attachments.length > 0)) {
			let senderName;
			try {
				if (Users && typeof Users.getNameUser === "function") {
					senderName = await Users.getNameUser(senderID);
				}
			} catch {
				senderName = undefined;
			}
			store.recordAnalytics({
				type: "message",
				threadID,
				senderID,
				senderName
			});
		}

		const threadCfg = store.getThreadConfig(threadID);

		for (const eventReg of eventRegistered) {
			const cmd = commands.get(eventReg);
			if (!cmd || typeof cmd.handleEvent !== "function") continue;
			if (store.isPassiveDisabled(cmd.config.name)) continue;
			const getText = buildGetText(cmd, threadCfg.lang);
			try {
				const start = Date.now();
				await cmd.handleEvent({ event, api, models, Users, Threads, Currencies, getText });
				if (DeveloperMode === true && event.body) {
					const time = moment.tz("Asia/Dhaka").format("HH:MM:ss L");
					logger(`[ ${time} ] Executed commandEvent ${cmd.config.name} (${Date.now() - start}ms)`, "[ DEV MODE ]");
				}
			} catch (err) {
				logger(global.getText("handleCommandEvent", "moduleError", cmd.config.name, err), "[ ERROR ]");
			}
		}
	};
};
