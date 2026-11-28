module.exports = function ({ api, models, Users, Threads, Currencies }) {
	const logger = require("../../utils/log.js");
	const moment = require("moment-timezone");

	function buildGetText(moduleObj) {
		if (!moduleObj || !moduleObj.languages || typeof moduleObj.languages !== "object") {
			return () => "";
		}
		const langCode = global.config.language || "en";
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
		const { allowInbox, DeveloperMode } = global.config;
		const { userBanned, threadBanned } = global.data;
		const { commands, eventRegistered } = global.client;
		let { senderID, threadID } = event;
		senderID = String(senderID);
		threadID = String(threadID);

		if (userBanned.has(senderID) || threadBanned.has(threadID) || (allowInbox === false && senderID === threadID)) {
			return;
		}

		for (const eventReg of eventRegistered) {
			const cmd = commands.get(eventReg);
			if (!cmd || typeof cmd.handleEvent !== "function") continue;
			const getText = buildGetText(cmd);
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
