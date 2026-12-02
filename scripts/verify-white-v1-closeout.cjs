const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.WHITE_QA_PLAYWRIGHT || 'playwright');
const origin = process.env.WHITE_QA_ORIGIN || 'http://127.0.0.1:3180';
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(origin).hostname),'只在本机运行验收');
const root = path.resolve(__dirname,'..');
const stamp = Date.now();
const account = 'U-DEMO-101';
const c = (page, extra='') => '/community-options/c-prototype?page='+page+extra;
const b = (page, extra='') => '/community-options/b-prototype?page='+page+extra;
const visit = (p, url) => p.goto(origin+url, {waitUntil:'domcontentloaded'});
const button = (p, name) => p.getByRole('button',{name,exact:true});
const has = (p, text) => p.getByText(text,{exact:true}).first().waitFor();
const keys = { works:'ai666-work-admin-v3', journal:'ai666-c-submissions-v1', submissions:'cp-activity-submissions', events:'bp-op-event-configs', people:'research-b-platform-v1' };
const date = new Date(stamp-30000).toISOString();
const work = (id, status='已公开', extra={})=>({id,title:'验收 '+id,author:'林间',authorId:account,status,official:false,mediaType:'图片',category:'摄影',created:date,publicAt:status==='待审核'?undefined:date,prompt:'海岸日光',summary:'验收素材',images:['/home-prototype/sea.png'],logs:[],hot:false,...extra});
const journal = (id)=>({id,contentId:id,accountId:account,kind:'work',title:'验收 '+id,status:'public'});
const sub = (id,contentId,user=account,extra={})=>({id,contentId,accountId:user,kind:'work',title:'投稿 '+id,activityCode:'closeout_demo',activityName:'活动奖验收',contentStatus:'approved',eligibility:'passed',reward:'ready',period:'202611',submittedAt:stamp-42000,...extra});
const event = (code='closeout_demo', tasks=[], extra={})=>({code,name:'活动奖验收',type:'long_term',start_time:'',end_time:'',cover_url:'/home-prototype/sea.png',description:'白版验收活动',sort_order:105,max_points:500,status:'进行中',unlock_rule:{requires:[]},extra_config:{featured_award:{points:20,limit:2},...extra},tasks});
const withEvents = (...events)=>({drafts:events,published:events});
const readRewards = p => p.evaluate(()=>JSON.parse(localStorage.getItem('white-activity-manual-grants')||'[]'));
async function seed(p, data, session={}){
  await visit(p, '/');
  await p.evaluate(({data,session})=>{
    for(const [key,value] of Object.entries(data))localStorage.setItem(key,JSON.stringify(value));
    for(const [key,value] of Object.entries(session))sessionStorage.setItem(key,String(value));
  },{data,session});
}
async function signIn(p,phone){
  await visit(p,c('login','&device=pc&state=new-account'));
  await p.locator('input[type=tel]').fill(phone);
  await p.locator('input[autocomplete=one-time-code]').fill('123456');
  await p.locator('.cp-login-dialog form button[type=submit]').click();
  await p.locator('.cp-login-dialog').waitFor({state:'hidden'});
}
async function editActivity(p,code){
 await visit(p,b('op-events'));
 await p.locator('tr[data-row-key="'+code+'"]').getByRole('button',{name:'编辑',exact:true}).click();
 const drawer=p.getByRole('dialog',{name:'编辑活动'});
 await drawer.waitFor();
 return drawer;
}
async function upload(drawer,file){
 await drawer.getByRole('switch',{name:/上传文件/}).click();
 await drawer.getByLabel('选择活动封面').setInputFiles(file);
}
async function grantsView(p){
  await visit(p,b('op-events','&code=closeout_demo'));
  await p.getByRole('tab',{name:'投稿作品'}).click();
  return p.getByRole('tabpanel',{name:'投稿作品'});
}
async function selectAllAndOpen(p,panel){
 for (const check of await panel.locator('tbody tr[data-row-key] input[type=checkbox]').all())await check.check();
 await button(panel,'手动发奖').click();
 return p.getByRole('dialog',{name:'手动发奖'});
}
async function hasText(locator,text){
 await locator.getByText(text,{exact:true}).first().waitFor();
}
const tests = {
 '01': async(p)=>{
  await signIn(p,'10000000102');
  await visit(p,c('points','&device=pc&state=records&reader=U-DEMO-102'));
  await p.locator('.cp-root').waitFor();
  assert.equal(await p.getByText('首次创建社区账号',{exact:true}).count(),0);
  for(let i=0;i<2;i++)await signIn(p,'10000000000');
  await visit(p,c('points','&device=pc&state=records&reader=U-DEMO-200'));
  await has(p,'首次创建社区账号');
  assert.equal(await p.getByText('首次创建社区账号',{exact:true}).count(),1);
  const expires=await p.evaluate(()=>JSON.parse(localStorage.getItem('research-b-platform-v1')).users.find(u=>u.id==='U-DEMO-200').createdAt);
  assert.ok(expires>stamp-1000);
  return '既有账号无注册奖，新号 +200，重复登录只有一笔';
 },
 '03': async(p)=>{
  await visit(p,b('users'));
  await p.getByRole('button',{name:'更多操作 U-DEMO-102'}).click();
  await p.getByRole('menuitem',{name:'调整积分'}).click();
  await button(p,'管理模板').click();
  const dialog=p.getByRole('dialog',{name:'加分常用模板'});
  await dialog.getByRole('textbox',{name:'模板原因'}).fill('验收模板');
  await dialog.getByRole('spinbutton',{name:'模板分值'}).fill('38');
  await button(dialog,'添加模板').click();
  await dialog.getByText(/验收模板 · 38 分/).first().waitFor();
  await button(dialog,'完 成').click().catch(()=>button(dialog,'完成').click());
  await p.getByRole('combobox',{name:'常用积分模板'}).click();
  await p.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({hasText:'验收模板 · 38 分'}).click();
  assert.equal(await p.getByRole('dialog',{name:'调整积分'}).getByRole('spinbutton').first().inputValue(),'38');
  return '添加加分模板并选用，表单实际带入 38 分';
 },
 '04': async(p)=>{
   await seed(p,{[keys.events]:withEvents(event()),[keys.submissions]:[sub('a','work-a'),sub('b','work-b'),sub('c','work-c','U-DEMO-102')]});
   const panel=await grantsView(p);
   const dialog=await selectAllAndOpen(p,panel);
   await dialog.getByPlaceholder('使用默认积分').nth(1).fill('60');
   await dialog.getByText('演示提交后结果待确认',{exact:true}).click();
   await button(dialog,'确认发奖').click();
   await button(panel,'查询原批次').click();
   await hasText(panel,'U-DEMO-102 · 确认未到账');
   await button(panel,'仅补发确认未到账的记录').click();
   assert.deepEqual((await readRewards(p)).filter(row=>row.rewardType==='submission').map(row=>row.points).sort((a,b)=>a-b),[60,100]);
   const repeat=await selectAllAndOpen(p,panel);
   await button(repeat,'确认发奖').click();
   await hasText(panel,'已确认到账 0 笔');
   assert.equal((await readRewards(p)).length,2);
   const reader=await p.context().newPage();
   await visit(reader,c('points','&device=pc&reader=U-DEMO-102&state=records'));
   await has(reader,'活动投稿奖励');
   await reader.close();
   return '三件投稿只发两位，100/60，查原批次只补未到账，再发不重复';
 },
 '05': async(p)=>{
   const names=['manual','machine','off'];
   await seed(p,{[keys.works]:names.map(id=>work(id)),[keys.events]:withEvents(event('closeout_demo',[],{auto_recover_on_machine_rejection:true}),event('noclaw')),
    [keys.submissions]:names.map((id,i)=>sub(id,id,account,{reward:'issued',awardPoints:50,rewardAt:stamp-35000,expiresAt:stamp+86400000,activityCode:i===2?'noclaw':'closeout_demo'}))});
   for(const id of names){
    await visit(p,b('work-detail','&id='+id));
    await button(p,'封禁').click();
    const ban=p.getByRole('dialog',{name:'封禁作品'});
    await ban.getByRole('textbox').first().fill('资格未通过');
    if(id!=='manual')await ban.getByText(/记录已生效的机审结论/).click();
    await button(ban,'确认').click();
    await has(p,'已封禁');
   }
   const results=await p.evaluate(()=>JSON.parse(localStorage.getItem('cp-activity-submissions')).map(row=>[row.id,row.reward,row.revokedPoints]));
   assert.deepEqual(results,[['manual','issued',undefined],['machine','revoked',50],['off','issued',undefined]]);
   return '人工及活动未开启的机审保持原奖，仅规则明确且已生效的机审追回';
 },
 '06': async(p)=>{
   const credit=(id,kind,date,change)=>({id,date,kind,change,expires:new Date(stamp+86400000).toISOString()});
   await seed(p,{[keys.people]:{users:[{id:account,name:'林间',points:44,kind:'普通用户',status:'正常',ledger:[
    credit('new','生效后测试加分',new Date(stamp-500).toISOString(),21),credit('old','历史验收加分','2026-11-29T23:59:00+08:00',23)]}]}});
   await visit(p,c('notifications','&device=mobile'));
   await has(p,'+21 积分 · 生效后测试加分');
   assert.equal(await p.getByText(/历史验收加分/).count(),0);
   await p.reload();
   await has(p,'+21 积分 · 生效后测试加分');
   assert.equal(await p.getByText('+21 积分 · 生效后测试加分',{exact:true}).count(),1);
   await visit(p,c('points','&device=pc&state=records'));
   await has(p,'历史验收加分');
   return '生效后同账目只留一条通知，刷新正确恢复，历史明细保留而旧通知不补';
 },
 '08': async(p)=>{
   await signIn(p,'10000000000');
   await visit(p,c('points','&device=pc&reader=U-DEMO-200'));
   const amount=await p.locator('.pc-points-total').innerText();
   await visit(p,b('users'));
   const th=p.locator('th').filter({hasText:'可用积分'}).last();
   await th.click();
   assert.equal(await th.getAttribute('aria-sort'),'ascending');
   await th.click();
   assert.equal(await th.getAttribute('aria-sort'),'descending');
   const value=async()=>p.locator('tr[data-row-key="U-DEMO-200"]').evaluate(row=>{
    const head=[...document.querySelectorAll('thead tr')].at(-1);
    const col=[...head.cells].find(x=>x.innerText.includes('可用积分'));
    return row.cells[col.cellIndex].innerText;
   }).catch(()=>null);
   let shown=await value();
   if(shown===null){await p.locator('.ant-pagination-item-2').last().click();shown=await value();}
   assert.equal(shown,amount);
   return '可用积分双向排序，C/B 同一新账号可用积分均为 '+amount;
 },
 '09': async(p)=>{
   await seed(p,{[keys.events]:withEvents(event()),[keys.submissions]:[sub('a','work-a'),sub('b','work-b'),sub('c','work-c')]});
   const panel=await grantsView(p);
   const first=await selectAllAndOpen(p,panel);
   await button(first,'确认发奖').click();
   await hasText(panel,'已确认到账 1 笔');
   const selected=await selectAllAndOpen(p,panel);
   await selected.locator('.ant-select').first().click();
   await p.getByText('精选奖励',{exact:true}).last().click();
   await button(selected,'确认发奖').click();
   await hasText(panel,'已确认到账 2 笔');
   const records=await readRewards(p);
   assert.equal(records.filter(row=>row.rewardType==='featured'&&row.points===20).length,2);
   assert.equal(records.filter(row=>row.rewardType==='submission').length,1);
   assert.equal(await panel.getByText('已精选',{exact:true}).count(),3);
   await panel.getByRole('button',{name:'取消精选',exact:true}).first().click();
   await panel.getByRole('button',{name:'精选',exact:true}).first().click();
   assert.equal((await readRewards(p)).length,3);
   return '同作者三件均精选，两笔各 20，投稿奖可同时领，取消再选不发';
 },
 '13': async(p)=>{
   await visit(p,c('work','&device=pc&item=restore&state=action-error'));
   await p.getByRole('button',{name:/喜欢|点赞/}).first().waitFor();
   await p.getByRole('button',{name:/喜欢|点赞/}).first().click();
   await has(p,'操作未完成，请重试');
   await visit(p,c('work','&device=pc&item=restore'));
   await p.locator('textarea').first().fill('验收待审核评论');
   await p.getByRole('button',{name:/发送|发布评论/}).last().click();
   await has(p,'评论已提交，审核通过后公开');
   return '作品互动失败有提示，普通用户评论提交后进入待审核';
 },
 '17': async(p)=>{
   const task=(name,type)=>({name,task_code:type,description:'验证真实完成日期',event_type:type,target_count:2,reward_points:10,expire_days:30,reward_dispatch_mode:'realtime',sort_order:1,cta_text:'去完成',cta_route:'',event_filter:{},quota_rule:{},validation_rule:{},unlock_day:1});
   const draft={title:'昨日待审闪念',body:'周任务验收内容',summary:'',blocks:[],media:'',cover:'',attachments:[],refs:[]};
   const pendingPost={id:'weekly-post-pending',kind:'post',author:'林间',authorId:account,official:false,maintainer:'',
     draft,published:null,review:'待审核',visibility:'未公开',runtime:'可用',revision:1,submissionId:'weekly-post-submission',
     submittedAt:new Date(stamp-86400000).toISOString(),firstPublishedAt:null,
     createdAt:date,updatedAt:date,edited:false,pinned:false,pinOrder:0,logs:[]};
   await seed(p,{[keys.events]:withEvents(event('meizhourenwu',[task('生成完成计数','aigc.generation_success'),task('作品公开计数','work.publish'),task('闪念公开计数','post.publish')])),
    [keys.works]:[work('published'),work('pending','待审核',{created:new Date(stamp-86400000).toISOString()}),work('before','已公开',{publicAt:new Date(stamp-120000).toISOString()})],
    'ai666-admin-content-20261006-v1':{records:[{...pendingPost,id:'weekly-post',visibility:'已公开',review:'已通过',firstPublishedAt:date,published:draft,submissionId:null},pendingPost],comments:[],reports:[],pending:[],completed:[]},
    ['white-account-points:'+account+':cp-tasks']:[
      {id:'generated',status:'completed',item:'light-image',createdAt:stamp-30000,completedAt:stamp-19000},
      {id:'generated',status:'completed',item:'light-image',createdAt:stamp-30000,completedAt:stamp-19000},
      {id:'failed',status:'failed',item:'light-image',completedAt:stamp-19000}]},{'cp-joined-at-meizhourenwu':stamp-60000,'cp-joined-meizhourenwu':1});
   await visit(p,c('activity','&item=meizhourenwu&device=mobile'));
   const row=(label)=>p.locator('.cp-national-task').filter({hasText:label});
   for(const [title,value] of [['生成完成计数','1/2'],['作品公开计数','1/2'],['闪念公开计数','1/2']])await hasText(row(title),value);
   await visit(p,b('work-detail','&id=pending'));
   await button(p,'审核').click();
   await button(p.getByRole('dialog',{name:'审核作品'}),'提交').click();
   await has(p,'审核通过，作品已公开');
   await visit(p,b('posts'));
   const pending=p.locator('tr[data-row-key="weekly-post-pending"]');
   await button(pending,'审核').click();
   await p.getByRole('dialog',{name:'审核提交'}).getByRole('button',{name:/^提\s*交$/}).click();
   await p.getByRole('dialog',{name:'审核提交'}).waitFor({state:'hidden'});
   await visit(p,c('activity','&item=meizhourenwu&device=mobile'));
   await hasText(row('作品公开计数'),'2/2');
   await hasText(row('闪念公开计数'),'2/2');
   return '成功生成去重，排除加入前及待审作品，昨日提交的作品和闪念均在今天审核公开后计入';
 },
 '19': async(p)=>{
   for(const device of ['pc','mobile']){
    await visit(p,c('activities','&device='+device));
    const card=p.locator('.cp-ra-card,.cp-ra-pc-featured').filter({hasText:'每周任务'});
    const src=await card.locator('.cp-ra-cover img,.cp-ra-pc-featured-art img').getAttribute('src');
    await visit(p,c('activity','&device='+device+'&item=meizhourenwu'));
    assert.equal(await p.locator('.cp-national-cover').getAttribute('src'),src);
   }
   return '电脑和手机活动卡及详情各使用同一图';
 },
 '21': async(p)=>{
   await visit(p,b('op-events'));
   await button(p,'新增活动').click();
   const drawer=p.getByRole('dialog',{name:'新建活动'});
   await drawer.locator('.activity-form input[type=text]').nth(0).fill('封面验收');
   await drawer.locator('.activity-form input[type=text]').nth(1).fill('cover_qa');
   await upload(drawer,root+'/public/retained/activity/activity-live-weekly.png');
   await drawer.locator('img[src^="data:image"]').first().waitFor();
   await drawer.locator('.ant-drawer-footer .ant-btn-primary').click();
   await drawer.waitFor({state:'hidden'});
   const edited=await editActivity(p,'cover_qa');
   const cover=edited.getByPlaceholder('请输入封面图 URL');
   const original=await cover.inputValue();
   assert.ok(original.startsWith('data:image'));
   await upload(edited,root+'/package.json');
   await has(p,'请选择 20 MB 内的图片');
   assert.equal(await edited.getByPlaceholder('上传成功后自动回填 URL').inputValue(),original);
   await edited.getByLabel('选择活动封面').setInputFiles(root+'/public/retained/activity/activity-live-growth.png');
   await p.waitForFunction(original=>document.querySelector('.activity-form input[placeholder="上传成功后自动回填 URL"]').value!==original,original);
   await edited.locator('.ant-drawer-footer .ant-btn-primary').click();
   await edited.waitFor({state:'hidden'});
   const reopened=await editActivity(p,'cover_qa');
   assert.notEqual(await reopened.getByPlaceholder('请输入封面图 URL').inputValue(),original);
   return '新建上传、错误保留旧图、替换后重开保留新图';
 },
 '22': async(p)=>{
   await visit(p,b('works'));
   await button(p,'全部作品（含演示样例）').click();
   await button(p,'第2页').click();
   const id=await p.locator('tr[data-work-row]').nth(3).getAttribute('data-work-row');
   await p.locator('tr[data-work-row="'+id+'"] .wm-work-cell').click();
   await p.getByRole('button',{name:/返回作品列表/}).click();
   await p.waitForFunction(id=>document.activeElement?.closest('tr')?.dataset.workRow===id,id);
   await p.locator('tr[data-work-row="'+id+'"] .wm-work-cell').click();
   await p.evaluate(id=>{
     const k='ai666-work-admin-v3';
     localStorage.setItem(k,JSON.stringify(JSON.parse(localStorage.getItem(k)).filter(row=>row.id!==id)));
   },id);
   await p.getByRole('button',{name:/返回作品列表/}).click();
   await p.waitForFunction(id=>document.activeElement?.closest('tr')?.dataset.workRow&&document.activeElement.closest('tr').dataset.workRow!==id,id);
   assert.equal(await button(p,'第2页').getAttribute('class'),'current');
   return '正常回第二页原行，原行被移除后聚焦邻近行';
 },
 '23': async(p)=>{
   await visit(p,b('works'));
   await button(p,'全部作品（含演示样例）').click();
   await p.getByRole('button',{name:/^预览封面 /}).last().click();
   const dlg=p.getByRole('dialog',{name:'封面大图'});
   const initial=await dlg.locator('img').getAttribute('alt');
   await button(dlg,'下一张').click();
   await p.waitForFunction(initial=>document.querySelector('dialog[open] img')?.getAttribute('alt')!==initial,initial);
   const next=await dlg.locator('img').getAttribute('alt');
   await p.keyboard.press('Escape');
   await dlg.waitFor({state:'hidden'});
   await p.waitForFunction(()=>document.querySelector('.wm-pagination .current')?.textContent==='2');
   assert.ok(next);
   const gallery=Array.from({length:21},(_,index)=>work('gallery-'+index,'已公开',{
     publicAt:new Date(stamp-index*1000).toISOString(),
     images:[index===20?'/qa-next-cover.png':'/home-prototype/sea.png'],
   }));
   await seed(p,{[keys.works]:gallery});
   await p.evaluate(()=>localStorage.removeItem('ai666-work-admin-filters-v1'));
   let canLoad=false;
   await p.route('**/qa-next-cover.png',async route=>{
     if(!canLoad){await route.abort('failed');return;}
     await route.fulfill({path:root+'/public/home-prototype/sea.png'});
   });
   await visit(p,b('works'));
   await button(p,'第1页').click();
   await p.getByRole('button',{name:/^预览封面 /}).last().click();
   await button(dlg,'下一张').click();
   await dlg.getByRole('alert').getByText(/封面加载失败/).waitFor();
   assert.match(await dlg.locator('img').getAttribute('alt'),/gallery-19/);
   canLoad=true;
   await button(dlg,'重试').click();
   await dlg.getByAltText('验收 gallery-20 封面').waitFor();
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.querySelector('.wm-pagination .current')?.textContent==='2');
   return '跨页封面直接关闭回原行，加载失败保留旧图，重试成功可定位新图';
 },
 '24': async(p)=>{
   const names=['spam-pending','spam-public','valid-prompt'];
   await seed(p,{[keys.works]:names.map((id,i)=>work(id,i===0?'待审核':'已公开')),[keys.journal]:names.map(journal)});
   await visit(p,b('work-detail','&id='+names[0]));
   await button(p,'审核').click();
   const review=p.getByRole('dialog',{name:'审核作品'});
   await button(review,'填入纯灌水拒绝原因').click();
   await button(review,'提交').click();
   await has(p,'未通过');
   await visit(p,b('work-detail','&id='+names[1]));
   await button(p,'下架').click();
   const down=p.getByRole('dialog',{name:'下架作品'});
   await button(down,'填写纯灌水处理原因').click();
   await button(down,'确认下架').click();
   await has(p,'已下架');
   await visit(p,b('work-detail','&id='+names[2]));
   await button(p,'下架').click();
   await button(p.getByRole('dialog',{name:'下架作品'}),'保留作品，提示修改提示词').click();
   await has(p,'已通知作者修改提示词');
   await visit(p,c('mine','&panel=content&device=mobile'));
   await has(p,'确认该作品为纯灌水，已移出公开列表。');
   await visit(p,c('notifications','&device=mobile'));
   await has(p,'请修改作品提示词');
   return '待审灌水拒绝，已公开灌水下架，作者可查原因，有效作品保留并收到提示';
 },
 '25': async(p)=>{
   await seed(p,{[keys.works]:[work('multi'),work('weekly','已公开',{activityCode:'meizhourenwu'}),work('legacy','已公开',{activityCode:'not-found'})],
    [keys.submissions]:[sub('a','multi'),sub('b','multi',account,{activityCode:'second',activityName:'第二场',period:'202612'})]});
   await visit(p,b('works'));
   await hasText(p.locator('tr[data-work-row="multi"]'),'活动奖验收、第二场');
   await hasText(p.locator('tr[data-work-row="weekly"]'),'未关联');
   await hasText(p.locator('tr[data-work-row="legacy"]'),'待核对');
   await visit(p,b('work-detail','&id=multi'));
   await has(p,'第二场');await has(p,'202612');
   return '列表按真实投稿显示，两场详情各有期次，周任务未关联，旧归属待核对';
 },
 '26': async(p)=>{
   await seed(p,{[keys.works]:[work('old','已封禁'),work('new','已封禁',{publicReason:'公开原因',logs:[{action:'封禁作品',reason:'内部备注'}]})],
    [keys.journal]:[journal('old'),journal('new')]});
   for(const device of ['pc','mobile']){
    await visit(p,c('mine','&panel=content&device='+device));
    await has(p,'历史未记录');await has(p,'公开原因');
    assert.equal(await p.getByText('内部备注',{exact:true}).count(),0);
   }
   return 'PC 和手机显示本次原因及历史未记录，内部备注未进入作者页';
 },
 '29': async(p)=>{
   const bodies=[];
   for(const device of ['pc','mobile']){
     await visit(p,c('notifications','&device='+device));
     await button(p,'公告').click();
     assert.equal(await p.getByText('功能更新说明',{exact:true}).count(),0);
     await p.getByRole('button',{name:/社区创作指南/}).click();
     bodies.push(await p.getByRole('dialog').innerText());
   }
   assert.equal(bodies[0],bodies[1]);
   return '两端打开同一篇已发布公告，正文一致且草稿不可见';
 }
};
(async()=>{
 const browser=await chromium.launch({channel:process.env.WHITE_QA_BROWSER||'chrome',headless:true});
 const list=process.argv.length>2?process.argv.slice(2):Object.keys(tests).sort();
 const rows=[];
 for(const id of list){
   const context=await browser.newContext({viewport:{width:1440,height:900},timezoneId:'Asia/Shanghai'});
   const p=await context.newPage();p.setDefaultTimeout(7500);
   let errors=[];p.on('pageerror',e=>errors.push(e.message));
   try{const note=await tests[id](p);assert.deepEqual(errors,[]);rows.push({id,passed:true,note});}
   catch(e){rows.push({id,passed:false,note:String(e).slice(0,1100),screen:(await p.locator('body').innerText().catch(()=>'' )).slice(-620),errors});}
   const result=rows.at(-1);
   console.error(result.id,result.passed?'通过':'失败');
   await context.close();
 }
 await browser.close();
 console.log(JSON.stringify({origin,checks:rows},null,2));
 if(rows.some(row=>!row.passed))process.exitCode=1;
})();
