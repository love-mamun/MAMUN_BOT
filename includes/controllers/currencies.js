module.exports = function ({ models }) {
	const Currencies = models.use('Currencies');

	async function getAll(...data) {
		let where, attributes;
		for (const i of data) {
			if (typeof i != 'object') throw global.getText("currencies", "needObjectOrArray");
			if (Array.isArray(i)) attributes = i;
			else where = i;
		}
		try {
			return (await Currencies.findAll({ where, attributes })).map(e => e.get({ plain: true }));
		} catch (error) {
			console.error(error);
			return [];
		}
	}

	async function getData(userID) {
		try {
			const data = await Currencies.findOne({ where: { userID: String(userID) } });
			if (data) return data.get({ plain: true });
			return false;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function setData(userID, options = {}) {
		if (typeof options != 'object') throw global.getText("currencies", "needObject");
		try {
			const record = await Currencies.findOne({ where: { userID: String(userID) } });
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
			const record = await Currencies.findOne({ where: { userID: String(userID) } });
			if (!record) return false;
			await record.destroy();
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function createData(userID, defaults = {}) {
		if (typeof defaults != 'object') throw global.getText("currencies", "needObject");
		try {
			await Currencies.findOrCreate({ where: { userID: String(userID) }, defaults });
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function increaseMoney(userID, money) {
		if (typeof money != 'number') throw global.getText("currencies", "needNumber");
		try {
			let record = await Currencies.findOne({ where: { userID: String(userID) } });
			if (!record) {
				await createData(userID, { money: 0, exp: 0, data: {} });
				record = await Currencies.findOne({ where: { userID: String(userID) } });
			}
			const current = Number(record.money || 0);
			await record.update({ money: current + money });
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	async function decreaseMoney(userID, money) {
		if (typeof money != 'number') throw global.getText("currencies", "needNumber");
		try {
			const record = await Currencies.findOne({ where: { userID: String(userID) } });
			if (!record) return false;
			const current = Number(record.money || 0);
			if (current < money) return false;
			await record.update({ money: current - money });
			return true;
		} catch (error) {
			console.error(error);
			return false;
		}
	}

	return {
		getAll,
		getData,
		setData,
		delData,
		createData,
		increaseMoney,
		decreaseMoney
	};
};
