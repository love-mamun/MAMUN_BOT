module.exports = function ({ Users, Threads, Currencies }) {
	const logger = require("../../utils/log.js");
	const { trackThreadEvent } = require("../../utils/groupFix.js");
	return async function ({ event }) {
		trackThreadEvent(event);
		const { allUserID, allCurrenciesID, allThreadID, userName, threadInfo } = global.data;
		const { autoCreateDB } = global.config;
		if (autoCreateDB != true) return;
		const { senderID, threadID } = event;
		const strSenderID = String(senderID);
		const strThreadID = String(threadID);

		try {
			if (event.isGroup == true && !allThreadID.includes(strThreadID)) {
				const threadIn4 = await Threads.getInfo(strThreadID);
				const setting = {
					threadName: threadIn4.threadName || "",
					adminIDs: threadIn4.adminIDs || [],
					nicknames: threadIn4.nicknames || {},
					participantIDs: threadIn4.participantIDs || []
				};
				allThreadID.push(strThreadID);
				threadInfo.set(strThreadID, setting);
				await Threads.createData(strThreadID, { threadInfo: setting, data: {} });
				if (Array.isArray(threadIn4.userInfo)) {
					for (const singleData of threadIn4.userInfo) {
						const uid = String(singleData.id);
						userName.set(uid, singleData.name);
						if (!allUserID.includes(uid)) {
							await Users.createData(uid, { name: singleData.name, data: {} });
							allUserID.push(uid);
							if (global.config.DeveloperMode) {
								logger(global.getText("handleCreateDatabase", "newUser", uid), "[ DATABASE ]");
							}
						}
					}
				}
				if (global.config.DeveloperMode) {
					logger(global.getText("handleCreateDatabase", "newThread", strThreadID), "[ DATABASE ]");
				}
			}

			if (senderID && (!allUserID.includes(strSenderID) || !userName.has(strSenderID))) {
				const infoUsers = await Users.getInfo(strSenderID);
				const name = (infoUsers && infoUsers.name) || "Facebook User";
				userName.set(strSenderID, name);
				if (!allUserID.includes(strSenderID)) {
					await Users.createData(strSenderID, { name, data: {} });
					allUserID.push(strSenderID);
					if (global.config.DeveloperMode) {
						logger(global.getText("handleCreateDatabase", "newUser", strSenderID), "[ DATABASE ]");
					}
				}
			}

			if (senderID && !allCurrenciesID.includes(strSenderID)) {
				await Currencies.createData(strSenderID, { money: 0, exp: 0, data: {} });
				allCurrenciesID.push(strSenderID);
			}
		} catch (err) {
			console.log(err);
		}
	};
};
