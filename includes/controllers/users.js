module.exports = function ({ models, api }) {
	const Users = models.use('Users');

	function callGetUserInfo(id) {
		return new Promise((resolve, reject) => {
			if (!api || typeof api.getUserInfo !== 'function') {
				return resolve({});
			}
			try {
				const maybePromise = api.getUserInfo(id, (err, data) => {
					if (err) return reject(err);
					resolve(data || {});
				});
				if (maybePromise && typeof maybePromise.then === 'function') {
					maybePromise.then((data) => resolve(data || {}), reject);
				}
			} catch (err) {
				reject(err);
			}
		});
	}

	async function getInfo(id) {
		try {
			const res = await callGetUserInfo(id);
			return (res && (res[id] || res[String(id)])) || {};
		} catch (error) {
			console.error(error);
			return {};
		}
	}

	async function getNameUser(id) {
		try {
			if (global.data && global.data.userName && global.data.userName.has(String(id))) {
				return global.data.userName.get(String(id));
			}
			const userData = await getData(id);
			if (userData && userData.name) {
				if (global.data && global.data.userName) {
					global.data.userName.set(String(id), userData.name);
				}
				return userData.name;
			}
			const info = await getInfo(id);
			if (info && info.name) {
				if (global.data && global.data.userName) {
					global.data.userName.set(String(id), info.name);
				}
				return info.name;
			}
			return "Facebook User";
		} catch {
			return "Facebook User";
		}
	}

	async function getAll(...data) {
		let where, attributes;
		for (const i of data) {
			if (typeof i != 'object') throw global.getText("users", "needObjectOrArray");
			if (Array.isArray(i)) attributes = i;
			else where = i;
		}
		try {
			return (await Users.findAll({ where, attributes })).map(e => e.get({ plain: true }));
		} catch (error) {
			console.error(error);
			return [];
		}
	}

	async function getData(userID) {
		try {
			const data = await Users.findOne({ where: { userID: String(userID) } });
			if (data) return data.get({ plain: true });
			return false;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function setData(userID, options = {}) {
		if (typeof options != 'object') throw global.getText("users", "needObject");
		try {
			const record = await Users.findOne({ where: { userID: String(userID) } });
			if (!record) return false;
			await record.update(options);
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function delData(userID) {
		try {
			const record = await Users.findOne({ where: { userID: String(userID) } });
			if (!record) return false;
			await record.destroy();
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function createData(userID, defaults = {}) {
		if (typeof defaults != 'object') throw global.getText("users", "needObject");
		try {
			await Users.findOrCreate({ where: { userID: String(userID) }, defaults });
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	return {
		getInfo,
		getNameUser,
		getAll,
		getData,
		setData,
		delData,
		createData
	};
};
