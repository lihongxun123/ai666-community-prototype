import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.WHITE_QA_PLAYWRIGHT||'playwright');
const base=process.env.WHITE_QA_ORIGIN||'http://127.0.0.1:3180';
const evidence=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../design-notes/white-integration-20261130/evidence');
await fs.mkdir(evidence,{recursive:true});
const browser=await chromium.launch({headless:true,...process.env.WHITE_QA_BROWSER&&{channel:process.env.WHITE_QA_BROWSER}});
const results=[],errors=[];
const C=base+'/community-options/c-prototype?',B=base+'/community-options/b-prototype?';
const url=(end,page,device='pc',extra='')=>end+'page='+page+'&device='+device+extra;
const open=async(page,href)=>{
 try{await page.goto(href,{waitUntil:'domcontentloaded'});}
 catch(error){
  if(!/net::ERR_ABORTED/.test(String(error))||!/\/(share|works)\//.test(href))throw error;
  await page.waitForURL(value=>value.pathname==='/community-options/c-prototype');
 }
};
const has=async(loc)=>{await loc.first().waitFor({state:'visible'});};
const selected=async(page,selector)=>assert.ok(await page.locator(selector).count(),selector);
const shot=async(page,name)=>{await page.screenshot({path:path.join(evidence,name+'.png'),animations:'disabled'});};
async function assertVerticalOrder(page,selectors){
 for(const selector of selectors)await has(page.locator(selector));
 const tops=await page.evaluate(selectors=>selectors.map(selector=>document.querySelector(selector).getBoundingClientRect().top),selectors);
 assert.ok(tops.every((top,index)=>index===0||top>tops[index-1]),JSON.stringify({selectors,tops}));
}
async function run(name,work,width=1440){
 const ctx=await browser.newContext({viewport:{width,height:width<500?844:900},permissions:['clipboard-read','clipboard-write'],locale:'zh-CN'});
 const p=await ctx.newPage();p.setDefaultTimeout(10000);
 ctx.on('page',tab=>tab.on('pageerror',e=>errors.push({name,message:e.message})));
 p.on('pageerror',e=>errors.push({name,message:e.message}));
 try{const facts=await work(p,ctx);const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,'page overflows horizontally');results.push({name,passed:true,facts,viewport:width});}
 catch(e){results.push({name,passed:false,error:e.message.slice(0,650),url:p.url(),screen:(await p.locator('body').innerText()).slice(0,330)});}
 await ctx.close();
}
await run('会员开通、积分和同一笔后台订单',async(p,ctx)=>{
 await open(p,url(C,'home'));await has(p.getByRole('button',{name:'会员',exact:true}));await shot(p,'home-desktop');await p.getByRole('button',{name:'会员',exact:true}).click();await has(p.locator('.white-member .plans'));
 assert.equal(await p.locator('.white-member .plan').count(),3);
 await shot(p,'membership-desktop');
 await p.locator('#plan-year [data-action="preview-style"]').click();await has(p.locator('[data-try-frame]'));await p.locator('[data-try-charm]').uncheck();await p.locator('[data-action="close-dialog"]').click();
 await p.locator('#plan-year [data-action="buy"]').click();await has(p.getByRole('heading',{name:'确认会员订单'}));await p.locator('[data-action="pay-order"]').click();await has(p.getByRole('heading',{name:'购买成功'}));await p.locator('[data-action="back-from-order"][data-value="orders"]').click();await has(p.getByRole('heading',{name:'会员订单'}));assert.match(await p.locator('.order').innerText(),/1990 永久积分已到账/);
 const b=await ctx.newPage();await open(b,url(B,'paid-memberships'));await b.getByRole('tab',{name:'会员订单'}).click();await has(b.locator('#member-admin-content td').filter({hasText:'年卡'}).first());assert.match(await b.locator('#member-admin-content').innerText(),/年卡/);
 await open(p,url(C,'points'));await has(p.locator('.pc-points-total'));assert.equal((await p.locator('.pc-points-total').innerText()).replace(/,/g,''),'2090');
 await open(p,url(C,'mine'));await has(p.getByRole('checkbox',{name:'动态挂件'}));await p.getByRole('checkbox',{name:'动态挂件'}).uncheck();await p.reload();await has(p.getByRole('checkbox',{name:'动态挂件'}));assert.equal(await p.getByRole('checkbox',{name:'动态挂件'}).isChecked(),false);
 await p.getByRole('button',{name:'查看我的公开主页'}).click();await has(p.locator('.member-public-badge').filter({hasText:'年卡会员'}));assert.equal(await p.locator('.member-public-large [data-membership-charm]').count(),0);await has(p.locator('.member-public-large [data-membership-frame]'));await open(p,url(C,'author','pc','&name=鹿与光'));assert.equal(await p.locator('.member-public-badge').count(),0);
 return '三档、本人公开主页头像框与其他作者区分、独立试戴、年卡成功、赠码、后台同单、积分从 100 到 2090、佩戴刷新保留';
});
await run('会员缺码开售与客服补发',async(p,ctx)=>{
 await open(p,url(C,'membership','mobile','&review=1'));await has(p.locator('#plan-year'));await p.locator('.membership-cases summary').click();await p.locator('#review-preset').selectOption('nocodes');await p.locator('#plan-year [data-action="buy"]').click();await has(p.getByText(/兑换码暂缺/));await p.locator('[data-action="pay-order"]').click();await has(p.locator('dialog[open] p').filter({hasText:'待补发'}));await p.locator('[data-action="back-from-order"][data-value="orders"]').click();
 const b=await ctx.newPage();await open(b,url(B,'paid-memberships'));await b.getByRole('tab',{name:'年卡兑换码'}).click();await b.locator('[data-member-admin-action="import-codes"]').click();await b.locator('[name="batch"]').fill('年卡样例');await b.locator('[name="codes"]').fill('DEMO-WHITE-GIFT');await b.locator('#member-admin-editor-submit').click();await b.getByRole('tab',{name:'会员订单'}).click();await b.locator('[data-member-admin-action="view-order"]').first().click();await b.locator('[data-member-admin-action="supply-code"]').click();await b.locator('#member-admin-editor-submit').click();await has(p.locator('.order code').filter({hasText:'DEMO-WHITE-GIFT'}));return '缺码可开售，运营导入演示库存，原单补发，手机原订单实时收到赠码';
},390);
await run('定向通知双端回执与收件人隔离',async(p,ctx)=>{
 const c=await ctx.newPage();await open(c,url(C,'home','mobile'));await open(p,url(B,'users'));
 for(const uid of ['U-DEMO-101','U-DEMO-102'])await p.getByRole('checkbox',{name:'选择 '+uid,exact:true}).check();
 await p.getByRole('button',{name:/批量发通知/}).click();await p.getByPlaceholder('1–50 字').fill('作品审核补充说明');await p.getByPlaceholder('1–2,000 字，保留换行').fill('请补充作品说明。\n保留原投稿即可。');
 await p.getByRole('button',{name:'预览通知'}).click();await has(p.getByText(/收件人 2 位/));await p.getByRole('button',{name:'确认发送'}).click();await has(c.getByRole('button',{name:'关闭提醒'}));await c.getByRole('button',{name:'关闭提醒'}).click();
 await open(p,url(B,'notifications-admin'));await has(p.getByText('0 / 2',{exact:true}));await open(c,url(C,'notifications','mobile'));await c.getByRole('button',{name:/作品审核补充说明/}).click();await has(c.getByRole('dialog'));assert.match(await c.getByRole('dialog').innerText(),/保留原投稿即可/);
 await has(p.getByText('1 / 2',{exact:true}));await open(c,url(C,'notifications','mobile','&reader=U-DEMO-105'));assert.equal(await c.getByRole('button',{name:/作品审核补充说明/}).count(),0);return '预览两人，关闭提醒仍 0/2，打开全文后 1/2，第三个账号无此通知';
});
await run('合并账号、重复奖励与原号停用',async p=>{
 await open(p,url(B,'users'));for(const uid of ['U-DEMO-101','U-DEMO-102'])await p.getByRole('checkbox',{name:'选择 '+uid,exact:true}).check();
 await p.getByRole('button',{name:'合并账号',exact:true}).click();await p.getByRole('button',{name:'预览合并结果'}).click();await has(p.getByText(/合并后可用 100 积分/));await p.getByPlaceholder('例如：用户申请将历史账号合入常用账号').fill('本机迁移验收');await p.getByRole('button',{name:'确认合并'}).click();await has(p.getByText('已合并至 U-DEMO-101',{exact:true}));await p.reload();await has(p.getByText('已合并至 U-DEMO-101',{exact:true}));await p.mouse.move(5,5);await shot(p,'account-merge-admin');return '两号扣重后取高为100，保留号入账，另一个账号停用，刷新后记录保留';
});
await run('电脑模型筛选与官方模板',async p=>{
 await open(p,url(C,'home'));const modelEntry=p.getByRole('link',{name:'模型广场',exact:true});assert.equal(await modelEntry.getAttribute('href'),'https://duoyuanx.com/pricing');assert.equal(await modelEntry.getAttribute('target'),'_blank');await p.getByRole('button',{name:/模型直通车/}).click();await has(p.getByRole('textbox',{name:'搜索模型'}));await p.getByRole('textbox',{name:'搜索模型'}).fill('midjourney');assert.equal(await p.locator('.cw-model-card').count(),1);assert.match(await p.locator('.cw-model-card a').getAttribute('href'),/pricing\/midjourney$/);
 const types=p.getByRole('navigation',{name:'模型类型'});
 assert.equal(await types.getByRole('button',{name:/^音频/}).isDisabled(),true);
 await types.getByRole('button',{name:/^视频/}).click();await has(p.getByText('没有找到匹配的模型'));await p.getByRole('button',{name:'清空筛选'}).click();assert.equal(await p.locator('.cw-model-card').count(),9);await shot(p,'models-desktop');
 await open(p,url(B,'content-templates'));await has(p.getByRole('button',{name:'新增官方模板'}));await open(p,url(C,'official-templates'));await has(p.getByRole('button',{name:'使用模板'}));await p.getByRole('button',{name:'使用模板'}).first().click();await has(p.locator('.pg-toolbar'));assert.ok((await p.locator('textarea').first().inputValue()).length);return '指定模型服务、无结果恢复、9 张样例卡、后台模板入口、使用模板预填创作';
});
await run('手机首页、社群和签到回流',async p=>{
 await open(p,url(C,'home','mobile'));
 await assertVerticalOrder(p,['.mh-banner','.wq-entries','.mh-topics','.mh-categories','.wf-grid']);
 assert.deepEqual(await p.locator('.wq-tile strong').allTextContents(),['教程','专题','社群']);await shot(p,'home-mobile');
 await p.getByRole('button',{name:'一起画个夏天',exact:true}).click();
 await p.waitForURL(value=>value.searchParams.get('page')==='activity'&&value.searchParams.get('item')==='ai_image_challenge');
 await open(p,url(C,'home','mobile'));
 await p.getByRole('button',{name:'社群',exact:true}).click();await has(p.getByRole('button',{name:'保存二维码'}));await p.getByRole('button',{name:'联系小助手'}).click();await has(p.locator('.cw-contact canvas'));
 await open(p,url(C,'home','mobile'));await p.locator('.wq-action').click();await has(p.locator('.cp-checkin-header'));await p.locator('dialog[open] button').filter({hasText:/签到|领取/}).last().click();await p.getByRole('button',{name:'关闭签到弹层'}).click();await has(p.locator('.wq-action'));assert.doesNotMatch(await p.locator('.wq-action').innerText(),/每日签到/);return 'Banner、金刚区、专题、分类、作品流按序；Banner 打开原活动，社群与签到入口可用';
},390);
await run('电脑首页区块、配置素材和发布入口',async p=>{
 await open(p,url(C,'home'));
 await assertVerticalOrder(p,['.hp-banner','.hp-shortcuts','.hp-categories','.hp-waterfall']);
 await has(p.locator('.hp-topic-stack .hp-topic'));
 await has(p.locator('.hp-waterfall .hp-work'));
 await p.getByRole('button',{name:/发布帖子/}).first().click();
 await p.waitForURL(value=>value.searchParams.get('page')==='post-publish');
 await open(p,url(C,'home'));
 await p.evaluate(()=>{
  sessionStorage.setItem('bp-op-slots-live',JSON.stringify([
   {id:'test-banner',title:'实际发布的 Banner',type:'首页 Banner',status:'已发布',target:'活动 · 生图挑战',device:'全端',cover:'/home-prototype/cat.png'},
  ]));
  window.dispatchEvent(new Event('bp-slots-change'));
 });
 const banner=p.getByRole('button',{name:'实际发布的 Banner'});
 await has(banner);
 assert.equal(await banner.locator('img').getAttribute('src'),'/home-prototype/cat.png');
 await p.evaluate(()=>{
  sessionStorage.setItem('bp-op-slots-live','[]');
  window.dispatchEvent(new Event('bp-slots-change'));
 });
 await banner.waitFor({state:'detached'});
 await has(p.locator('.hp-waterfall .hp-work'));
 return '运营区域在作品之前；使用实际已发布素材；取消投放时不占位；发布帖子直达帖子表单';
});
await run('手机底栏和弹层的浏览器返回',async p=>{
 await open(p,url(C,'home','mobile'));
 const nav=p.getByRole('navigation',{name:'底部导航'});
 const mine=nav.getByRole('button',{name:'我的',exact:true});
 await mine.click();
 await has(p.getByRole('button',{name:/积分中心/}));
 const mineUrl=p.url(),entryCount=await p.evaluate(()=>history.length);
 await mine.click();
 assert.equal(await p.evaluate(()=>history.length),entryCount);
 await p.getByRole('button',{name:'每日签到',exact:true}).first().click();
 const checkin=p.getByRole('dialog',{name:'每日签到'});
 await has(checkin);
 await p.goBack();
 await p.waitForURL(mineUrl);
 await checkin.waitFor({state:'hidden'});
 await p.goForward();
 await has(checkin);
 await checkin.getByRole('button',{name:'关闭签到弹层'}).click();
 await p.waitForURL(mineUrl);
 await p.setViewportSize({width:390,height:640});
 const content=p.getByRole('button',{name:'查看夏日海岸',exact:true});
 await content.scrollIntoViewIfNeeded();
 const workspace=p.locator('.cp-desktop-workspace');
 const scrollTop=await workspace.evaluate(element=>element.scrollTop);
 assert.ok(scrollTop>0);
 await content.click();
 await p.waitForURL(value=>value.searchParams.get('page')==='work');
 await p.getByRole('button',{name:'返回',exact:true}).first().click();
 await p.waitForURL(mineUrl);
 await p.waitForFunction(expected=>Math.abs(document.querySelector('.cp-desktop-workspace').scrollTop-expected)<3,scrollTop);
 await open(p,url(C,'create','mobile'));
 const create=nav.getByRole('button',{name:'AI创作'});
 await has(create);
 assert.equal(await create.getAttribute('aria-current'),'page');
 return '重复点击当前底栏不新增历史；签到关闭和浏览器返回都留在我的；作品返回恢复原列表位置；创作底栏标记当前页';
},390);
await run('访客登录后恢复签到',async p=>{
 await open(p,url(C,'home','pc','&state=guest'));
 await has(p.getByRole('button',{name:'登录社区'}));
 await p.locator('.community-checkin').click();
 const login=p.getByRole('dialog',{name:'手机验证码登录'});
 const checkin=p.getByRole('dialog',{name:'每日签到'});
 await has(login);
 assert.equal(await checkin.isVisible(),false);
 await login.getByPlaceholder('请输入手机号').fill('10000000101');
 await login.getByRole('button',{name:'获取验证码'}).click();
 await login.getByRole('button',{name:'登录',exact:true}).click();
 await has(checkin);
 await checkin.getByRole('button',{name:/^签到 \+\d+ 积分$/}).click();
 await has(checkin.getByText(/签到成功，到账 \d+ 积分/));
 await checkin.getByRole('button',{name:'关闭签到弹层'}).click();
 await p.waitForURL(value=>value.searchParams.get('page')==='home'&&!value.searchParams.has('state'));
 await has(p.getByRole('button',{name:'我的菜单'}));
 return '游客无法直接签到，登录后回到原操作，主动签到后才产生积分';
});
await run('后台兑换记录深链和刷新',async p=>{
 await open(p,url(B,'op-redemptions'));
 await p.waitForURL(value=>value.searchParams.get('page')==='op-shop'&&value.searchParams.get('tab')==='records');
 await p.reload();
 await has(p.locator('.shop-management'));
 assert.match(await p.locator('.bp-header').innerText(),/兑换记录/);
 assert.equal(await p.getByRole('button',{name:'新增站点'}).count(),0);
 return '原兑换地址重定向至兑换记录，刷新留在记录页';
});
await run('老分享与发布地址',async p=>{
 await open(p,base+'/share/shareIndex?work_no=sea&post_no=restore&device=mobile');await p.waitForURL(/page=work/);await has(p.locator('[data-page="work"]'));await open(p,base+'/share/shareIndex?post_no=restore-color&return_to=community&device=mobile');await p.waitForURL(/page=post/);await has(p.locator('[data-page="post"]'));await open(p,base+'/share/shareIndex?work_no=unknown-test-id');await has(p.getByText('这条内容暂不可查看'));
 await open(p,base+'/works/publish?device=mobile');await has(p.locator('[data-field="title"]'));await open(p,base+'/works/publish/no-such-generation?device=mobile');await has(p.getByText('这次生成暂无可发布的成果'));return '双编号优先作品，帖子按编号返回，错误编号安全退回，手机直接发布与无效生成记录';
},390);
await run('公告与活动奖励产品规则',async p=>{
 await open(p,url(C,'notifications','mobile'));await p.getByRole('button',{name:'公告',exact:true}).click();await p.getByRole('button',{name:/社区创作指南/}).click();await has(p.getByRole('heading',{name:'社区创作指南'}));
 await open(p,url(B,'op-event-edit','pc','&rules=1'));await p.locator('.cw-product-rules > summary').click();await p.locator('.cw-product-rules details > summary').filter({hasText:/05/}).click();await p.getByRole('button',{name:'确认追回'}).click();await has(p.getByText(/实扣 30 分/));
 await p.locator('.cw-product-rules details > summary').filter({hasText:/04/}).click();await p.getByRole('button',{name:'确认发奖'}).click();await p.getByRole('button',{name:'确认发奖'}).click();await has(p.getByText('已入账 2 笔，共 160 分'));return '手机可读已发布公告；原奖仅追回剩余 30 分；按人发奖两次确认仍是 160 分';
});
await run('统计口径与目录',async p=>{
 await open(p,url(B,'analytics-metrics'));const frame=p.frameLocator('iframe[title="数据分析"]');await has(frame.locator('[data-analytics-metric-row][data-id="A-02"]'));
 const rows=frame.locator('[data-analytics-metric-row]');assert.equal(await rows.count(),46);
 const button=frame.locator('[data-analytics-metric-open][data-id="A-02"]');assert.match(await button.getAttribute('data-formula'),/66.7%/);await button.click();return '指标中心包含 46 个编号，A-02 说明按 6 成功、3 失败计算 66.7%';
});
for(const width of [390,1440]){
 await run((width<500?'手机':'电脑')+'积分不足开会员并带原素材回到创作',async p=>{
  const device=width<500?'mobile':'pc';
  await open(p,url(C,'create',device,'&state=insufficient'));
  const prompt='雨后山间的松林，保留参考图的构图';
  await p.locator('textarea').first().fill(prompt);
  const imageInput=p.locator('input[type=file][accept="image/*"]').first();
  await imageInput.setInputFiles(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../public/home-prototype/portrait.png'));
  await has(p.locator(width<500?'.lw-reference-preview img':'.pg-reference-thumb img'));
  await p.locator(width<500?'.lw-submit button':'.pg-generate').click();await has(p.locator('#plan-month'));await p.reload();await has(p.locator('#plan-month'));
  await p.locator('#plan-month [data-action="buy"]').click();await p.locator('[data-action="pay-order"]').click();await p.locator('[data-action="back-from-order"][data-value="source"]').click();
  const image=p.locator(width<500?'.lw-reference-preview img':'.pg-reference-thumb img');
  await has(image);await p.waitForFunction(sel=>document.querySelector(sel)?.naturalWidth>0,width<500?'.lw-reference-preview img':'.pg-reference-thumb img');
  assert.equal(await p.locator('textarea').first().inputValue(),prompt);
  assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.getItem('cp-tasks')||'[]').length),0);
  return '上传本机参考图，积分不足时转会员，刷新会员页后模拟支付，返回同一提示词和可预览的参考图，尚未生成任务';
 },width);
}
await run('后台人工发分、个人收件与明细',async(p,ctx)=>{
 const c=await ctx.newPage();await open(c,url(C,'notifications','mobile'));await open(p,url(B,'users'));await p.bringToFront();
 const account=p.locator('tr').filter({hasText:'U-DEMO-101'}).first();
 await account.getByRole('button',{name:'更多操作'}).click();await p.getByRole('menuitem',{name:'调整积分'}).click();
 const dialog=p.getByRole('dialog').last();await dialog.locator('input[id$="points"]').fill('12');await dialog.locator('[id$="publicReason"]').fill('社区共创奖励');await dialog.locator('[id$="reason"]').fill('运营复核演示');
 await dialog.getByRole('button',{name:/^保\s*存$/}).click();
 const receipt=c.getByRole('button',{name:/积分已到账.*12 积分/});await has(receipt);assert.doesNotMatch(await receipt.innerText(),/运营复核演示/);await receipt.click();await has(c.locator('.cp-points-balance'));assert.match(await c.locator('.cp-points-balance').innerText(),/112/);
 await open(c,url(C,'points','mobile','&state=records'));await has(c.getByText('社区共创奖励',{exact:true}));
 await open(c,url(C,'notifications','mobile','&reader=U-DEMO-105'));assert.equal(await c.getByRole('button',{name:/积分已到账.*12 积分/}).count(),0);
 return '运营发放 12 分，收件人收到普通积分通知，余额 112，明细显示奖励，其他人看不到通知';
});
await run('手机从真实原型生成结果打开旧发布地址',async p=>{
 await open(p,url(C,'create','mobile'));await p.locator('textarea').first().fill('森林雪景创作');await p.locator('.lw-submit button').click();
 await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('cp-tasks')||'[]').some(t=>t.status==='completed'));
 const id=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('cp-tasks')).find(t=>t.status==='completed').id);
 await open(p,base+'/works/publish/'+encodeURIComponent(id)+'?device=mobile');await has(p.locator('[data-field="title"]'));
 assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.getItem('cp-result')).prompt),'森林雪景创作');
 return '在白版手机创建并完成演示生成，使用原生成编号打开旧发布地址，编辑器带回原图像结果与提示词';
},390);
await run('新手从注册到解锁七日成长计划',async p=>{
 const signIn=async()=>{await open(p,url(C,'login','mobile','&state=new-account'));await p.locator('input[type=tel]').fill('1'+'0'.repeat(10));await p.locator('input[autocomplete=one-time-code]').fill('000000');await p.locator('button[type=submit]').click();await p.waitForURL(u=>u.searchParams.get('page')!=='login');};
 await signIn();await open(p,url(C,'home','mobile'));await has(p.locator('.wq-action').filter({hasText:'新手任务'}));
 await open(p,url(C,'work','mobile','&item=restore'));await p.getByRole('button',{name:/^喜欢/}).first().click();await p.getByRole('button',{name:'分享',exact:true}).first().click();await has(p.getByRole('button',{name:'已复制',exact:true}));
 await open(p,url(C,'profile-edit','mobile'));await p.locator('input[type=file]').setInputFiles(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../public/home-prototype/portrait.png'));await p.locator('textarea').fill('记录松林和山间创作。');await p.locator('input[value="女"]').check();await p.getByRole('button',{name:'保存资料'}).click();
 await p.waitForFunction(()=>sessionStorage.getItem('account:U-DEMO-200:cp-newcomer-incomplete')==='0');
 await open(p,url(C,'activity','mobile','&item=newbie_task'));await has(p.getByText('已完成',{exact:true}).first());assert.equal(await p.getByText('已完成',{exact:true}).count(),5);
 await open(p,url(C,'home','mobile'));await has(p.locator('.wq-action').filter({hasText:'每日签到'}));await signIn();
 const records=await p.evaluate(()=>({earned:JSON.parse(sessionStorage.getItem('account:U-DEMO-200:cp-newcomer-awards')),register:JSON.parse(sessionStorage.getItem('account:U-DEMO-200:cp-registration-grant'))}));
 assert.equal(records.earned.length,5);assert.equal(records.earned.reduce((s,r)=>s+r.points,0),150);assert.equal(records.register.expires-records.register.at,60*86400000);
 await open(p,url(C,'points','mobile'));assert.match(await p.locator('.cp-points-balance').innerText(),/350/);
 return '新手完成注册、浏览、完善资料、互动、分享，五项共 150 分；独立建号奖励 200 分只发一次。首页回到签到，七日成长计划解除新手前置限制';
},390);
await run('官方模板下架与恢复跨端同步',async(p,ctx)=>{
 const c=await ctx.newPage();await open(c,url(C,'official-templates'));const title=await c.locator('.cw-template h2').first().innerText();
 await open(p,url(B,'content-templates'));await p.bringToFront();const row=p.locator('tr').filter({hasText:title}).first();await row.getByRole('button',{name:/^更多模板操作/}).click();await p.getByRole('menuitem',{name:'下架',exact:true}).click();await p.getByRole('dialog').last().getByRole('button',{name:/^确\s*认$/}).click();await c.waitForFunction(title=>![...document.querySelectorAll('.cw-template h2')].some(n=>n.textContent===title),title);
 await p.getByRole('dialog').last().waitFor({state:'hidden'});await p.bringToFront();await row.getByRole('button',{name:/^更多模板操作/}).click();await p.getByRole('menuitem',{name:'上架',exact:true}).click();await p.getByRole('dialog').last().getByRole('button',{name:/^确\s*认$/}).click();await has(c.getByRole('heading',{name:title,exact:true}));
 return '运营下架后原模板从用户模板库消失，重新上架后同一模板恢复，可继续使用';
});
await browser.close();
const result={origin:base,checkedAt:new Date().toISOString(),results,errors};
await fs.writeFile(path.join(evidence,'walkthrough.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
if(results.some(r=>!r.passed)||errors.length)process.exitCode=1;
