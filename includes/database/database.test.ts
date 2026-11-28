import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { sequelize, Sequelize } = require('./index.js');
const createModels = require('./model.js');
const createUsersController = require('../controllers/users.js');
const createThreadsController = require('../controllers/threads.js');
const createCurrenciesController = require('../controllers/currencies.js');

(global as any).getText = (...args: string[]) => args.join(':');
(global as any).data = {
  userName: new Map(),
  allUserID: [],
};

test('mocked sequelize authenticates and initializes models', async () => {
  await assert.doesNotReject(() => sequelize.authenticate());
  const models = createModels({ Sequelize, sequelize });
  assert.ok(models.use('Users'));
  assert.ok(models.use('Threads'));
  assert.ok(models.use('Currencies'));
});

test('Users controller supports createData, getData, setData, getAll, and delData', async () => {
  const models = createModels({ Sequelize, sequelize });
  const users = createUsersController({ models, api: { getUserInfo: async () => ({}) } });

  await users.createData('1001', { name: 'Alice', data: { role: 'user' } });
  const fetched = await users.getData('1001');
  assert.equal(fetched.userID, '1001');
  assert.equal(fetched.name, 'Alice');

  await users.setData('1001', { name: 'Alice Updated' });
  const updated = await users.getData('1001');
  assert.equal(updated.name, 'Alice Updated');

  const all = await users.getAll(['userID', 'name']);
  assert.ok(all.some((u: any) => u.userID === '1001' && u.name === 'Alice Updated'));

  await users.delData('1001');
  assert.equal(await users.getData('1001'), false);
});

test('Threads controller supports createData, getData, setData, and delData', async () => {
  const models = createModels({ Sequelize, sequelize });
  const threads = createThreadsController({ models, api: { getThreadInfo: async () => ({}) } });

  await threads.createData('2001', { threadInfo: { threadName: 'Test Group' }, data: {} });
  const fetched = await threads.getData('2001');
  assert.equal(fetched.threadID, '2001');
  assert.equal(fetched.threadInfo.threadName, 'Test Group');

  await threads.setData('2001', { threadInfo: { threadName: 'Renamed Group' } });
  const updated = await threads.getData('2001');
  assert.equal(updated.threadInfo.threadName, 'Renamed Group');

  await threads.delData('2001');
  assert.equal(await threads.getData('2001'), false);
});

test('Currencies controller supports createData, increaseMoney, and decreaseMoney', async () => {
  const models = createModels({ Sequelize, sequelize });
  const currencies = createCurrenciesController({ models });

  await currencies.createData('3001', { money: 100, exp: 10, data: {} });
  await currencies.increaseMoney('3001', 50);
  let row = await currencies.getData('3001');
  assert.equal(row.money, 150);

  const ok = await currencies.decreaseMoney('3001', 40);
  assert.equal(ok, true);
  row = await currencies.getData('3001');
  assert.equal(row.money, 110);

  const insufficient = await currencies.decreaseMoney('3001', 500);
  assert.equal(insufficient, false);

  await currencies.delData('3001');
  assert.equal(await currencies.getData('3001'), false);
});
