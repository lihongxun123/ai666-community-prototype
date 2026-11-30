const assert = require('node:assert/strict');
const { chromium } = require(process.env.WHITE_QA_PLAYWRIGHT || 'playwright');
const origin = process.env.WHITE_QA_ORIGIN || 'http://127.0.0.1:3180';
const base = origin + '/community-options/';
const button = (scope,name)=>scope.getByRole('button',{name,exact:true});
const text = (scope,name)=>scope.getByText(name,{exact:true});
async function guest(browser){
  const context=await browser.newContext({viewport:{width:1440,height:900},timezoneId:'Asia/Shanghai'});
  const page=await context.newPage();
  page.setDefaultTimeout(7500);
  await page.goto(base+'c-prototype');
  await page.locator('.mh-root').waitFor();
  await page.goto(base+'c-prototype?page=home&state=guest&device=pc');
  await button(page,'登录社区').waitFor();
  await page.getByRole('button',{name:/^查看作品：/}).first().click();
  await page.locator('[data-page="work"]').waitFor();
  await button(page,'登录社区').waitFor();
  const favorite=page.getByRole('button',{name:/收藏/}).last();
  assert.equal(await favorite.getAttribute('aria-pressed'),'false');
  await favorite.click();
  const login=page.getByRole('dialog',{name:'手机验证码登录'});
  await login.waitFor();
  await button(login,'关闭登录').click();
  await page.locator('[data-page="work"]').waitFor();
  await button(page,'登录社区').waitFor();
  assert.equal(await favorite.getAttribute('aria-pressed'),'false');
  await page.reload();
  await button(page,'登录社区').waitFor();
  await context.close();
  console.log('PASS bare entry → home, guest home → public work → favorite requires login, cancel/reload preserves guest');
}
async function grants(browser){
  const context=await browser.newContext({viewport:{width:1440,height:900},timezoneId:'Asia/Shanghai'});
  const page=await context.newPage();
  page.setDefaultTimeout(7500);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'b-prototype');
  await button(page.getByRole('navigation',{name:'后台导航'}),'活动管理').click();
  const activity=page.locator('tr[data-row-key="ai_image_challenge"]');
  await button(activity,'详情').click();
  await page.getByRole('tab',{name:'投稿作品'}).click();
  const row=page.locator('tr[data-row-key="sub-demo-1"]');
  await text(row,'U-DEMO-101').waitFor();
  const start=async()=>{
    await row.getByRole('checkbox').check();
    await button(page,'手动发奖').click();
    return page.getByRole('dialog',{name:'手动发奖'});
  };
  let dialog=await start();
  await dialog.getByText('演示提交后结果待确认',{exact:true}).click();
  await button(dialog,'确认发奖').click();
  const receipt=page.getByRole('region',{name:'发奖批次结果'});
  await button(receipt,'查询原批次').click();
  await text(receipt,'U-DEMO-101 · 确认未到账').waitFor();
  const pendingId=(await receipt.locator('p').first().innerText()).split(' ').at(-1);
  dialog=await start();
  await dialog.locator('.ant-select').first().click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:'首页推荐奖励'}).click();
  await text(dialog,'首页推荐奖励每件 500 分，每人每期最多 10 次。').waitFor();
  await button(dialog,'确认发奖').click();
  const latest=receipt.getByRole('link',{name:'查看该笔用户积分明细'});
  await latest.waitFor();
  assert.match(await receipt.innerText(),/500 分/);
  assert.doesNotMatch(await receipt.innerText(),new RegExp(pendingId));
  const adminLocation=page.url();
  await page.close();
  const reopened=await context.newPage();
  reopened.setDefaultTimeout(7500);
  await reopened.goto(adminLocation);
  await reopened.getByRole('tab',{name:'投稿作品'}).click();
  const restored=reopened.getByRole('region',{name:'发奖批次结果'});
  await text(restored,'批次 '+pendingId).waitFor();
  await text(restored,'U-DEMO-101 · 确认未到账').waitFor();
  assert.equal(await reopened.getByRole('combobox',{name:'选择发奖批次'}).count(),1);
  await button(restored,'仅补发确认未到账的记录').click();
  const link=restored.getByRole('link',{name:'查看该笔用户积分明细'});
  await link.waitFor();
  const targetUrl=new URL(await link.getAttribute('href'),reopened.url()).href;
  const landing=Promise.any([
    context.waitForEvent('page',{timeout:8000}),
    reopened.waitForURL(targetUrl,{timeout:8000}).then(()=>reopened),
  ]);
  await link.click();
  const user=await landing;
  user.setDefaultTimeout(7500);
  const matched=user.locator('.cp-points-ledger-row[aria-current=true]');
  await matched.waitFor();
  await text(matched,'活动投稿奖励').waitFor();
  await text(matched,'生图挑战 · 旧照修复练习').waitFor();
  await text(matched,'+100').waitFor();
  await text(user,'活动首页推荐奖励').waitFor();
  await user.goto(base+'c-prototype?page=home&state=guest&device=pc');
  await button(user,'登录社区').waitFor();
  await user.goto(targetUrl);
  await button(user,'去登录').click();
  const login=user.getByRole('dialog',{name:'手机验证码登录'});
  await login.getByPlaceholder('请输入手机号').fill('10000000101');
  await login.getByPlaceholder('请输入验证码').fill('123456');
  await login.locator('button[type=submit]').click();
  await text(matched,'生图挑战 · 旧照修复练习').waitFor();
  await text(matched,'+100').waitFor();
  assert.equal(await text(user,'活动投稿奖励').count(),1);
  await matched.click();
  const source=user.locator('article.cp-submission[aria-current=true]');
  await text(source,'旧照修复练习').waitFor();
  await text(source,'投稿资格 已通过 · 奖励 已到账 100 积分').waitFor();
  await button(source,'查看活动').click();
  await user.getByText(/每篇额外奖励 500 积分，每人每期最多 10 次/).first().waitFor();
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('PASS clean B menu and default account, older pending batch survives later grant and tab close, repayment and 500-point recommendation land in account, C receipt lands on exact 100-point record before and after login → exact submission → activity');
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.WHITE_QA_BROWSER||'chrome',headless:true});
  try{await guest(browser);await grants(browser);}
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
