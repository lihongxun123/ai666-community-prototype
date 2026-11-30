import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.WHITE_QA_PLAYWRIGHT || 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const origin = process.env.WHITE_QA_ORIGIN || 'http://127.0.0.1:3181';
const results = [];
async function verify(name, run) {
  try {
    const outcome = await run();
    results.push({ name, passed: true, outcome });
  } catch (error) {
    results.push({ name, passed: false, error: String(error.message).slice(0, 800) });
  }
}

await verify('合并积分算法与第三号拦截', async () => {
  const source = await fs.readFile(path.join(root, 'app/community-options/b-prototype/account-merge.ts'), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  new Function('exports', code)(exports);
  const { previewMerge } = exports;
  const now = Date.parse('2026-11-30T12:00:00+08:00');
  const opening = (number, points, expires) => ({
    id: 'U-DEMO-' + number, name: '样例' + number, status: '正常', kind: '普通用户', points,
    ledger: [{ id: number + '-opening', change: points, expires, kind: '初始演示余额' }],
  });
  const a = opening(101, 80, '2026-12-05 10:20:00');
  const b = opening(102, 120, '2027-02-01 11:00:00');
  const compare = (other, keep) => previewMerge([a, other], [a.id, other.id], keep, {}, now);
  const first = compare(b, a.id);
  assert.deepEqual([first.points, first.pointsSource, first.pointBatches[0].expires], [100, b.id, b.ledger[0].expires]);
  const other = compare(b, b.id);
  assert.deepEqual([other.points, other.pointsSource], [120, b.id]);
  const tied = compare(opening(102, 100, b.ledger[0].expires), a.id);
  assert.deepEqual([tied.points, tied.pointsSource, tied.pointBatches[0].expires], [80, a.id, a.ledger[0].expires]);
  const expired = compare(opening(102, 120, '2026-11-20 10:20:00'), a.id);
  assert.deepEqual([expired.points, expired.accounts[1].available], [80, 0]);
  const third = opening(105, 50, b.ledger[0].expires);
  const blocked = previewMerge([a, b, third], [a.id, third.id], a.id, {}, now);
  assert.deepEqual(blocked.related, [b.id]);
  assert.equal(blocked.blockers.length, 1);
  return { first: 100, reverse: 120, tieSource: a.id, expiredSourceAvailable: 0, requiredThird: b.id };
});

const browser = await chromium.launch({
  headless: true, ...(process.env.WHITE_QA_BROWSER ? { channel: process.env.WHITE_QA_BROWSER } : {}),
});
async function trace(name, run) {
  await verify(name, async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: 'zh-CN' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const open = (side, destination, query = {}) => {
        const params = new URLSearchParams({ page: destination, device: 'pc', ...query });
        return page.goto(origin + '/community-options/' + side + '-prototype?' + params);
      };
      const outcome = await run(page, open);
      assert.deepEqual(errors, []);
      return outcome;
    } finally {
      await context.close();
    }
  });
}
async function sendDemoCode(page, sampleNumber) {
  await page.locator('input[type=tel]').fill(sampleNumber);
  await page.getByRole('button', { name: '获取验证码', exact: true }).click();
  await page.getByRole('button', { name: '登录', exact: true }).click();
}
await trace('保留 102 后两端积分、登录和公开主页一致', async (page, open) => {
  await open('b', 'users');
  for (const user of ['U-DEMO-102', 'U-DEMO-101']) {
    await page.getByRole('checkbox', { name: '选择 ' + user, exact: true }).check();
  }
  await page.getByRole('button', { name: '合并账号', exact: true }).click();
  await page.getByRole('button', { name: '预览合并结果', exact: true }).click();
  await page.getByText(/合并后可用 114 积分/).waitFor();
  await page.getByText('所选积分批次与到期时间').click();
  await page.getByText(/2026-12-05.*114/).waitFor();
  await page.getByPlaceholder('例如：用户申请将历史账号合入常用账号').fill('本机产品原型合并复查');
  await page.getByRole('button', { name: '确认合并', exact: true }).click();
  await page.getByText('已合并至 U-DEMO-102', { exact: true }).waitFor();
  await open('c', 'login', { reader: 'U-DEMO-101' });
  await sendDemoCode(page, '10000000101');
  await page.getByText(/此登录方式已停用/).waitFor();
  await page.getByRole('button', { name: /用保留的微信登录/ }).click();
  await page.waitForURL(url => url.searchParams.get('reader') === 'U-DEMO-102' && url.searchParams.get('page') !== 'login');
  await open('c', 'points', { reader: 'U-DEMO-102' });
  await page.getByText('限时 114 分 · 永久 0 分', { exact: true }).waitFor();
  await open('c', 'mine', { reader: 'U-DEMO-102' });
  await page.getByRole('button', { name: '查看我的公开主页' }).click();
  await page.waitForURL(url => url.searchParams.get('page') === 'author' && url.searchParams.get('account') === 'U-DEMO-102');
  return { retained: 'U-DEMO-102', balance: 114, previousPhone: '停用', profile: '同一保留账号' };
});
await trace('通知发送、记录与合并权限分别校验', async (page, open) => {
  await open('b', 'users', { permission: 'user-list:notification-view' });
  await page.getByRole('button', { name: '通知发送记录', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: /批量发通知/ }).count(), 0);
  assert.equal(await page.getByRole('button', { name: '合并账号', exact: true }).count(), 0);
  await open('b', 'notifications-admin', { permission: 'user-list:notification-send' });
  await page.getByText('暂无查看通知发送记录权限', { exact: true }).waitFor();
  await open('b', 'users', { permission: 'user-list:account-merge' });
  await page.getByRole('button', { name: '合并账号', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: '通知发送记录', exact: true }).count(), 0);
  return { view: '只能查发送记录', send: '可以发通知，直接访问历史受限', merge: '可以合并账号，历史入口隐藏' };
});
await trace('离线通知、访客、重新登录和全文已读', async (page, open) => {
  await open('b', 'users');
  await page.getByRole('checkbox', { name: '选择 U-DEMO-101', exact: true }).check();
  await page.getByRole('button', { name: /批量发通知/ }).click();
  await page.getByPlaceholder('1–50 字').fill('离线通知复查');
  await page.getByPlaceholder('1–2,000 字，保留换行').fill('本地演示正文。');
  await page.getByRole('button', { name: '预览通知', exact: true }).click();
  await page.getByRole('button', { name: '确认发送', exact: true }).click();
  await page.getByText('通知已存入收件人的消息中心').waitFor();
  await open('c', 'notifications', { state: 'guest' });
  await page.getByRole('heading', { name: '消息中心' }).waitFor();
  assert.equal(await page.getByRole('button', { name: /离线通知复查/ }).count(), 0);
  async function loginAndSeeReminder() {
    await open('c', 'login', { state: 'guest' });
    await sendDemoCode(page, '10000000000');
    await page.getByRole('button', { name: '关闭提醒', exact: true }).waitFor();
  }
  await loginAndSeeReminder();
  await page.getByRole('button', { name: '关闭提醒', exact: true }).click();
  assert.equal(await page.locator('.cw-reminder').count(), 0);
  await page.getByRole('button', { name: '我的菜单', exact: true }).click();
  await page.getByRole('button', { name: '退出登录', exact: true }).click();
  await page.waitForURL(url => url.searchParams.get('page') === 'login');
  await open('b', 'notifications-admin');
  await page.getByText('0 / 1', { exact: true }).waitFor();
  await loginAndSeeReminder();
  await page.getByRole('button', { name: '查看全文', exact: true }).click();
  await page.getByRole('dialog').getByText('本地演示正文。', { exact: true }).waitFor();
  await open('b', 'notifications-admin');
  await page.getByText('1 / 1', { exact: true }).waitFor();
  return { guest: '隐藏个人定向消息', dismissed: '未读，下一次登录补提醒', opened: '后台由 0/1 变 1/1' };
});
await browser.close();

const evidence = path.join(root, 'design-notes/white-integration-20261130/evidence/review');
await fs.mkdir(evidence, { recursive: true });
const report = { origin, checkedAt: new Date().toISOString(), results };
await fs.writeFile(path.join(evidence, 'account.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (results.some(result => !result.passed)) process.exitCode = 1;
