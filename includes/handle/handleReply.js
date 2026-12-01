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
		if (!event.messageReply) return;
		const { handleReply, commands } = global.client;
		const { messageID, threadID, messageReply } = event;
		if (!Array.isArray(handleReply) || handleReply.length === 0) return;

		const indexOfHandle = handleReply.findIndex(e => e.messageID == messageReply.messageID);
		if (indexOfHandle < 0) return;

		const indexOfMessage = handleReply[indexOfHandle];
		const handleNeedExec = commands.get(indexOfMessage.name);
		if (!handleNeedExec || typeof handleNeedExec.handleReply !== "function") {
			return api.sendMessage(global.getText("handleReply", "missingValue"), threadID, messageID);
		}

		const getText = buildGetText(handleNeedExec);
		try {
			await handleNeedExec.handleReply({
				api,
				event,
				models,
				Users,
				Threads,
				Currencies,
				handleReply: indexOfMessage,
				getText
			});
		} catch (error) {
			return api.sendMessage(global.getText("handleReply", "executeError", error), threadID, messageID);
		}
	};
};
