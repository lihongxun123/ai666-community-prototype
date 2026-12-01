import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.WHITE_QA_PLAYWRIGHT||'playwright');
const origin=process.env.WHITE_QA_ORIGIN||'http://127.0.0.1:3180';
const browser=await chromium.launch(process.env.WHITE_QA_BROWSER?{channel:process.env.WHITE_QA_BROWSER}:{});
const user=(page,rest='')=>origin+'/community-options/c-prototype?device=pc&page='+page+rest;
const admin=(page,rest='')=>origin+'/community-options/b-prototype?page='+page+rest;
const results=[];
const test=async(name,work)=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();
  page.setDefaultTimeout(9000);
  try{results.push({name,passed:true,result:await work(page,context)});}
  catch(error){results.push({name,passed:false,url:page.url(),error:String(error)});}
  finally{await context.close();}
};
async function buy(page,tier){
  await page.goto(user('membership'));
  await page.locator('#plan-'+tier+' [data-action=buy]').click();
  await page.locator('[data-action=pay-order]').click();
  await page.getByRole('heading',{name:'购买成功'}).waitFor();
  await page.locator('[data-action=back-from-order][data-value=source]').click();
  await page.waitForURL(url=>url.searchParams.get('page')==='home');
}

await test('次日签到配置、会员连签和历史到账',async page=>{
  await page.clock.install({time:new Date('2026-11-30T02:00:00Z')});
  await page.goto(admin('op-checkin'));
  await page.getByRole('spinbutton',{name:'D2 积分',exact:true}).fill('67');
  await page.getByRole('button',{name:'保存配置',exact:true}).click();
  await page.getByRole('button',{name:'确认保存',exact:true}).click();
  await page.getByText(/2026-12-01 00:00 生效/).first().waitFor();
  await page.goto(user('checkin'));
  await page.getByRole('button',{name:'签到 +20 积分',exact:true}).click();
  await page.getByText(/今日已到账 20/).first().waitFor();
  await page.clock.setSystemTime(new Date('2026-12-01T02:00:00Z'));
  await page.reload();
  await page.getByRole('button',{name:'签到 +67 积分',exact:true}).click();
  await page.getByText(/今日已到账 67/).first().waitFor();
  await buy(page,'month');
  await page.goto(user('checkin'));
  await page.getByText(/今日已到账 67/).first().waitFor();
  await page.clock.setSystemTime(new Date('2026-12-02T02:00:00Z'));
  await page.reload();
  await page.getByRole('button',{name:'签到 +80 积分',exact:true}).click();
  await page.getByText(/今日已到账 80/).first().waitFor();
  await page.goto(admin('op-checkin'));
  await page.getByRole('tab',{name:'签到记录',exact:true}).click();
  for(const amount of [20,67,80])await page.getByRole('row').filter({hasText:'U-DEMO-101'}).filter({hasText:amount+' 积分'}).waitFor();
  return '周一20，周二使用新67分，开会员后周二记录仍67，周三到达连签3天的(20+20)×2=80，后台三日数据一致。';
});
await test('过期积分剔除和限时优先抵扣',async page=>{
  await page.clock.install({time:new Date('2026-11-30T04:00:00Z')});
  await page.goto(user('points'));
  await page.locator('.pc-points-total').waitFor();
  await page.evaluate(()=>sessionStorage.setItem('cp-checkins',JSON.stringify([{date:'2026-01-01',points:411}])));
  await page.reload();
  assert.equal(await page.locator('.pc-points-total').innerText(),'100');
  await buy(page,'month');
  await page.goto(user('points'));
  await page.getByText(/限时 100 分 · 永久 390 分/).waitFor();
  await page.evaluate(()=>sessionStorage.setItem('cp-tasks',JSON.stringify([{id:'demo-expense',item:'light-image',status:'completed',points:140,createdAt:Date.now()-10}])));
  await page.reload();
  await page.getByText(/限时 0 分 · 永久 350 分/).waitFor();
  assert.equal(await page.locator('.pc-points-total').innerText(),'350');
  return '已过期的411无法使用。140分结算先扣100限时，再扣40永久，余额剩350。';
});
await test('邀请注册、首次互动、审核发布与实际额度',async(page,context)=>{
  await page.goto(user('invite'));
  await page.getByRole('button',{name:'复制邀请链接',exact:true}).click();
  const link=await page.evaluate(()=>navigator.clipboard.readText());
  assert.equal(new URL(link).searchParams.get('reader'),'U-DEMO-102');
  const friend=await context.newPage();
  await friend.goto(link);
  await friend.locator('input[autocomplete=tel-national]').fill('10000000000');
  await friend.locator('input[autocomplete=one-time-code]').fill('000000');
  await friend.getByRole('button',{name:'登录',exact:true}).last().click();
  await friend.waitForURL(url=>url.searchParams.get('page')!=='login');
  await page.getByText('完成注册 · 已到账 50 分',{exact:true}).waitFor();
  await friend.goto(user('work','&reader=U-DEMO-102'));
  await friend.getByRole('button',{name:/^喜欢/}).first().click();
  await page.getByText('首次互动 · 已到账 50 分',{exact:true}).waitFor();
  await friend.goto(origin+'/works/publish?device=mobile');
  const title='邀请首次作品走查',png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a90sAAAAASUVORK5CYII=','base64');
  for(const [key,value] of Object.entries({title,prompt:'原创图像测试提示词',body:'用于核对邀请好友首次发布是否在审核后到账。'}))await friend.locator('[data-field='+key+']').fill(value);
  await friend.locator('[data-field=media]').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:png});
  await friend.getByRole('button',{name:'发布作品',exact:true}).first().click();
  await friend.waitForURL(/page=mine/);
  await page.getByText('首次发布 · 待完成',{exact:true}).waitFor();
  const operator=await context.newPage();
  await operator.goto(admin('works'));
  await operator.getByRole('button',{name:'查看'+title,exact:true}).click();
  await operator.getByRole('button',{name:'审核',exact:true}).click();
  await operator.getByRole('dialog').getByRole('button',{name:'提交',exact:true}).click();
  await operator.getByText('审核通过，作品已公开',{exact:true}).waitFor();
  await page.getByText('首次发布 · 已到账 100 分',{exact:true}).waitFor();
  await operator.goto(admin('op-invite'));
  const inviter=operator.getByRole('row').filter({hasText:'U-DEMO-101'});
  await inviter.filter({hasText:'200 积分'}).waitFor();
  return '邀请人与受邀人分属不同账号。注册50、互动50，发布待审前无奖，通过后100。C、B合计200。';
});
await test('七日成长自然日、独立进度与第八日结束',async page=>{
  const growth=user('activity','&item=growth_7day');
  await page.clock.install({time:new Date('2026-11-30T15:40:00Z')});
  await page.goto(growth);
  await page.evaluate(()=>sessionStorage.setItem('cp-newcomer-finished',String(Date.now()-86400000)));
  await page.reload();
  await page.getByRole('button',{name:'开始七日成长',exact:true}).first().click();
  await page.getByText(/第 1 天 · 参与期至/).first().waitFor();
  for(const item of ['restore','sea','girl','restore']){
    await page.goto(user('work','&item='+item));
    await page.locator('main .reading-actions-wrap').first().waitFor();
  }
  await page.goto(growth);
  const first=page.locator('.cp-national-task').filter({hasText:/浏览 3 条 AIGC 内容/});
  await first.locator('.cp-task-pc-result').filter({hasText:'已完成'}).waitFor();
  assert.match(await first.innerText(),/3\/3/);
  await page.clock.setSystemTime(new Date('2026-11-30T16:10:00Z'));
  await page.reload();
  const second=page.locator('.cp-national-task').filter({hasText:/复制 1 条 Prompt/});
  assert.equal(await second.getByRole('button',{name:'去复制',exact:true}).isEnabled(),true);
  await page.clock.setSystemTime(new Date('2026-12-07T02:00:00Z'));
  await page.reload();
  await page.getByText('参与期已结束',{exact:true}).first().waitFor();
  assert.equal(await page.locator('.cp-national-task').filter({hasText:'已过期'}).count(),6);
  assert.equal(await page.locator('.cp-national-task button:not(:disabled)').count(),0);
  return 'D1三件不同作品记3/3，重复打开不计。北京时间零点解锁D2，D8显示六项未完成的历史已过期。';
});
await test('活动按达标会员锁奖且到期后照原单到账',async page=>{
  await buy(page,'year');
  await page.goto(user('activity','&item=ai_image_challenge'));
  await page.getByText('会员活动积分示例',{exact:true}).click();
  const panel=page.locator('.cp-ra-member-reward');
  await panel.getByRole('button',{name:'模拟任务达标',exact:true}).click();
  await panel.getByText(/锁定 150 分.*待发放/).waitFor();
  await panel.getByRole('button',{name:'模拟会员到期',exact:true}).click();
  await panel.getByText(/锁定 150 分.*待发放/).waitFor();
  await panel.getByRole('button',{name:'发放锁定积分',exact:true}).click();
  await panel.getByText(/待发预算 0 分 · 已用预算 150 分/).waitFor();
  await panel.getByRole('button',{name:'查看积分明细',exact:true}).click();
  await page.getByRole('button',{name:/会员活动奖励.*150/}).first().waitFor();
  return '年卡达标锁定150，过期不会重算，发放后已用预算及积分流水均为150。';
});

await browser.close();
console.log(JSON.stringify({origin,results},null,2));
if(results.some(row=>!row.passed))process.exitCode=1;
