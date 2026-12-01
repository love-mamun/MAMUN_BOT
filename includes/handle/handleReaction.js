module.exports = function ({ api, models, Users, Threads, Currencies }) {
	const { patchApiForGroups, trackThreadEvent } = require("../../utils/groupFix.js");
	patchApiForGroups(api);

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
		trackThreadEvent(event);
		const { handleReaction, commands } = global.client;
		const { messageID, threadID } = event;
		if (!Array.isArray(handleReaction) || handleReaction.length === 0) return;

		const indexOfHandle = handleReaction.findIndex(e => e.messageID == messageID);
		if (indexOfHandle < 0) return;

		const indexOfMessage = handleReaction[indexOfHandle];
		const handleNeedExec = commands.get(indexOfMessage.name);
		if (!handleNeedExec || typeof handleNeedExec.handleReaction !== "function") {
			return api.sendMessage(global.getText("handleReaction", "missingValue"), threadID, messageID);
		}

		const getText = buildGetText(handleNeedExec);
		try {
			await handleNeedExec.handleReaction({
				api,
				event,
				models,
				Users,
				Threads,
				Currencies,
				handleReaction: indexOfMessage,
				getText
			});
		} catch (error) {
			return api.sendMessage(global.getText("handleReaction", "executeError", error), threadID, messageID);
		}
	};
};
