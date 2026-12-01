module.exports = function ({ api, models, Users, Threads, Currencies }) {
	const stringSimilarity = require("string-similarity");
	const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const logger = require("../../utils/log.js");
	const moment = require("moment-timezone");
	const { getStore } = require("../../utils/store.js");
	const { startScheduler } = require("../../utils/scheduler.js");
	const { patchApiForGroups, trackThreadEvent } = require("../../utils/groupFix.js");

	patchApiForGroups(api);

	const store = getStore();
	if (!global.__mamunSchedulerStarted && api && typeof api.sendMessage === "function") {
		global.__mamunSchedulerStarted = true;
		startScheduler({ api, store, logger });
	}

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
		const dateNow = Date.now();
		const time = moment.tz("Asia/Dhaka").format("HH:MM:ss DD/MM/YYYY");
		const { allowInbox, PREFIX, ADMINBOT, NDH, DeveloperMode, adminOnly, ndhOnly, adminPaOnly } = global.config;
		const { userBanned, threadBanned, threadInfo, threadData, commandBanned } = global.data;
		const { commands, cooldowns } = global.client;

		let { body, senderID, threadID, messageID } = event;
		if (!body) return;

		senderID = String(senderID);
		threadID = String(threadID);

		const adminList = (ADMINBOT || []).map(String);
		const ndhList = (NDH || []).map(String);
		const isAdmin = adminList.includes(senderID);
		const isNdh = ndhList.includes(senderID);

		if (adminOnly === true && !isAdmin) return;
		if (ndhOnly === true && !isAdmin && !isNdh) return;
		if (adminPaOnly === true && !isAdmin && !event.isGroup) return;
		if (allowInbox === false && !event.isGroup && !isAdmin && !isNdh) return;

		const threadSetting = threadData.get(threadID) || threadData.get(parseInt(threadID)) || {};
		const threadPrefix = threadSetting.hasOwnProperty("PREFIX") ? threadSetting.PREFIX : PREFIX;
		const prefixRegex = new RegExp(`^(<@!?${senderID}>|${escapeRegex(threadPrefix)})\\s*`);
		if (!prefixRegex.test(body)) return;

		if (userBanned.has(senderID) || threadBanned.has(threadID)) {
			if (!isAdmin && !isNdh) {
				if (userBanned.has(senderID)) {
					const { reason, dateAdded } = userBanned.get(senderID) || {};
					return api.sendMessage(global.getText("handleCommand", "userBanned", reason, dateAdded), threadID, async (err, info) => {
						if (!err && info && info.messageID) {
							await new Promise(resolve => setTimeout(resolve, 5000));
							return api.unsendMessage(info.messageID);
						}
					}, messageID);
				}
				if (threadBanned.has(threadID)) {
					const { reason, dateAdded } = threadBanned.get(threadID) || {};
					return api.sendMessage(global.getText("handleCommand", "threadBanned", reason, dateAdded), threadID, async (err, info) => {
						if (!err && info && info.messageID) {
							await new Promise(resolve => setTimeout(resolve, 5000));
							return api.unsendMessage(info.messageID);
						}
					}, messageID);
				}
			}
		}

		const [matchedPrefix] = body.match(prefixRegex);
		const args = body.slice(matchedPrefix.length).trim().split(/ +/);
		const commandName = (args.shift() || "").toLowerCase();
		let command = commands.get(commandName);

		if (!command) {
			const allCommandName = Array.from(commands.keys());
			if (allCommandName.length > 0 && commandName) {
				const checker = stringSimilarity.findBestMatch(commandName, allCommandName);
				if (checker.bestMatch.rating >= 0.5) {
					command = commands.get(checker.bestMatch.target);
				} else {
					return api.sendMessage(global.getText("handleCommand", "commandNotExist", checker.bestMatch.target), threadID, messageID);
				}
			} else {
				return;
			}
		}

		if (store.isCommandDisabled(command.config.name) && !isAdmin) {
			return api.sendMessage(
				`⛔ এই কমান্ডটি (${command.config.name}) বর্তমানে অ্যাডমিন কনসোল থেকে সাময়িকভাবে বন্ধ রাখা হয়েছে।\n(Command "${command.config.name}" is currently disabled from the Admin Console.)`,
				threadID,
				messageID
			);
		}

		if (commandBanned.get(threadID) || commandBanned.get(senderID)) {
			if (!isAdmin) {
				const banThreads = commandBanned.get(threadID) || [];
				const banUsers = commandBanned.get(senderID) || [];
				if (banThreads.includes(command.config.name)) {
					return api.sendMessage(global.getText("handleCommand", "commandThreadBanned", command.config.name), threadID, async (err, info) => {
						if (!err && info && info.messageID) {
							await new Promise(resolve => setTimeout(resolve, 5000));
							return api.unsendMessage(info.messageID);
						}
					}, messageID);
				}
				if (banUsers.includes(command.config.name)) {
					return api.sendMessage(global.getText("handleCommand", "commandUserBanned", command.config.name), threadID, async (err, info) => {
						if (!err && info && info.messageID) {
							await new Promise(resolve => setTimeout(resolve, 5000));
							return api.unsendMessage(info.messageID);
						}
					}, messageID);
				}
			}
		}

		if (
			command.config.commandCategory &&
			command.config.commandCategory.toLowerCase() === "nsfw" &&
			!global.data.threadAllowNSFW.includes(threadID) &&
			!isAdmin
		) {
			return api.sendMessage(global.getText("handleCommand", "threadNotAllowNSFW"), threadID, async (err, info) => {
				if (!err && info && info.messageID) {
					await new Promise(resolve => setTimeout(resolve, 5000));
					return api.unsendMessage(info.messageID);
				}
			}, messageID);
		}

		let threadInfo2 = threadInfo.get(threadID);
		if (event.isGroup === true && !threadInfo2) {
			try {
				threadInfo2 = await Threads.getInfo(threadID);
				if (threadInfo2 && Object.keys(threadInfo2).length > 0) {
					threadInfo.set(threadID, threadInfo2);
				}
			} catch (err) {
				logger(global.getText("handleCommand", "cantGetInfoThread", err), "[ ERROR ]");
			}
		}

		let permssion = 0;
		const findAdmin = (threadInfo2 && Array.isArray(threadInfo2.adminIDs))
			? threadInfo2.adminIDs.find(el => String(el.id) === senderID)
			: null;

		if (isAdmin) permssion = 3;
		else if (isNdh) permssion = 2;
		else if (findAdmin) permssion = 1;

		if ((command.config.hasPermssion || 0) > permssion) {
			return api.sendMessage(global.getText("handleCommand", "permssionNotEnough", command.config.name), threadID, messageID);
		}

		if (!cooldowns.has(command.config.name)) {
			cooldowns.set(command.config.name, new Map());
		}
		const timestamps = cooldowns.get(command.config.name);
		const expirationTime = (command.config.cooldowns || 1) * 1000;
		if (timestamps.has(senderID) && dateNow < timestamps.get(senderID) + expirationTime) {
			return api.setMessageReaction("⏳", messageID, (err) => {
				if (err) logger(global.getText("handleCommand", "cantSetMessageReaction", err), "[ ERROR ]");
			}, true);
		}

		const threadCfg = store.getThreadConfig(threadID);
		const getText = buildGetText(command, threadCfg.lang);
		try {
			store.recordAnalytics({
				type: "command",
				threadID,
				senderID,
				commandName: command.config.name
			});
			await command.run({
				api,
				event,
				args,
				models,
				Users,
				Threads,
				Currencies,
				permssion,
				getText
			});
			timestamps.set(senderID, dateNow);

			if (DeveloperMode === true) {
				logger(
					global.getText(
						"handleCommand",
						"executeCommand",
						time,
						commandName,
						senderID,
						threadID,
						args.join(" "),
						Date.now() - dateNow
					),
					"[ DEV MODE ]"
				);
			}
		} catch (e) {
			return api.sendMessage(global.getText("handleCommand", "commandError", commandName, e), threadID, messageID);
		}
	};
};
