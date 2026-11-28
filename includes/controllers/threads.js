module.exports = function ({ models, api }) {
	const Threads = models.use('Threads');

	function callGetThreadInfo(threadID) {
		return new Promise((resolve, reject) => {
			if (!api || typeof api.getThreadInfo !== 'function') {
				return resolve({});
			}
			try {
				const maybePromise = api.getThreadInfo(threadID, (err, data) => {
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

	async function getInfo(threadID) {
		try {
			const result = await callGetThreadInfo(threadID);
			return result || {};
		} catch (error) {
			console.error(error);
			return {};
		}
	}

	async function getAll(...data) {
		let where, attributes;
		for (const i of data) {
			if (typeof i != 'object') throw global.getText("threads", "needObjectOrArray");
			if (Array.isArray(i)) attributes = i;
			else where = i;
		}
		try {
			return (await Threads.findAll({ where, attributes })).map(e => e.get({ plain: true }));
		} catch (error) {
			console.error(error);
			return [];
		}
	}

	async function getData(threadID) {
		try {
			const data = await Threads.findOne({ where: { threadID: String(threadID) } });
			if (data) return data.get({ plain: true });
			return false;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function setData(threadID, options = {}) {
		if (typeof options != 'object') throw global.getText("threads", "needObject");
		try {
			const record = await Threads.findOne({ where: { threadID: String(threadID) } });
			if (!record) return false;
			await record.update(options);
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function delData(threadID) {
		try {
			const record = await Threads.findOne({ where: { threadID: String(threadID) } });
			if (!record) return false;
			await record.destroy();
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function createData(threadID, defaults = {}) {
		if (typeof defaults != 'object') throw global.getText("threads", "needObject");
		try {
			await Threads.findOrCreate({ where: { threadID: String(threadID) }, defaults });
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	return {
		getInfo,
		getAll,
		getData,
		setData,
		delData,
		createData
	};
};
