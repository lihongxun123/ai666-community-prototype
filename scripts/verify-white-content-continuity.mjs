import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.WHITE_QA_PLAYWRIGHT||'playwright');
const origin=process.env.WHITE_QA_ORIGIN||'http://127.0.0.1:3180';
const base=origin+'/community-options/';
const user=(page,rest='')=>base+'c-prototype?device=mobile&page='+page+rest;
const admin=(page,rest='')=>base+'b-prototype?page='+page+rest;
const browser=await chromium.launch({channel:process.env.WHITE_QA_BROWSER||'chrome'});
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jT5sAAAAASUVORK5CYII=','base64');
const results=[];
const errors=[];
async function review(name,walk){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  context.on('page',tab=>tab.on('pageerror',error=>errors.push(error.message)));
  try{
    const c=await context.newPage();
    const b=await context.newPage();
    await b.setViewportSize({width:1440,height:900});
    c.setDefaultTimeout(7000);
    b.setDefaultTimeout(7000);
    results.push({name,passed:true,observation:await walk(c,b)});
  }catch(error){
    results.push({name,passed:false,message:error.message});
  }finally{
    await context.close();
  }
}

for(const spent of [120,150])await review('封禁与原奖励分别处理 · 原奖励剩 '+(150-spent)+' 分',async(c,b)=>{
  await c.goto(user('activity','&item=ai_image_challenge'));
  await c.getByRole('button',{name:'立即参与',exact:true}).first().click();
  await c.goto(origin+'/works/publish?activity_code=ai_image_challenge&device=mobile');
  const title='白版活动作品审核演示';
  const fields={title,prompt:'示例山间月色',scene:'风景分享',model:'Seedream',
    body:'生图挑战样例。山间月光配合层层山脉保留影调次序，在原型中提交一个原创图片的完整草稿与活动投稿 #生图挑战'};
  for(const [key,value] of Object.entries(fields))await c.locator('[data-field='+key+']').fill(value);
  await c.locator('[data-field=media]').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:png});
  await c.getByRole('button',{name:'发布作品',exact:true}).first().click();
  await c.waitForURL(/page=activity/);
  assert.equal(new URL(c.url()).searchParams.get('item'),'ai_image_challenge');
  const row=await c.evaluate(()=>JSON.parse(localStorage.getItem('cp-activity-submissions'))[0]);
  assert.equal(row.awardPoints,50);
  assert.equal(row.reward,'issued');
  await c.evaluate(({accountId,spent})=>{localStorage.setItem('white-account-points:'+accountId+':cp-tasks',JSON.stringify([{id:'demo-original-batch-use',item:'light-image',status:'completed',points:spent,createdAt:Date.now()}]));},{accountId:row.accountId,spent});
  const remaining=150-spent;
  await b.goto(admin('work-detail','&id='+row.contentId));
  await b.bringToFront();
  await b.getByRole('heading',{name:title,exact:true}).waitFor();
  await b.getByText(/资格通过.*已发 50 积分/).waitFor();
  await b.getByRole('button',{name:'审核',exact:true}).click();
  await b.getByRole('dialog').getByRole('button',{name:'提交',exact:true}).click();
  await b.getByText('审核通过，作品已公开',{exact:true}).waitFor();
  await b.getByRole('button',{name:'封禁',exact:true}).click();
  const ban=b.getByRole('dialog',{name:'封禁作品'});
  await ban.getByRole('textbox').nth(0).fill('原图非作者原创');
  await ban.getByRole('textbox').nth(1).fill('演示内部调查备注');
  await ban.getByRole('button',{name:'确认',exact:true}).click();
  await b.getByText('操作已完成，作品展示状态已更新',{exact:true}).waitFor();
  await b.getByText('已封禁',{exact:true}).first().waitFor();
  await c.goto(user('mine','&panel=content'));
  const card=c.getByRole('article').filter({hasText:title});
  await card.getByText('原图非作者原创',{exact:true}).waitFor();
  assert.equal(await card.getByText('已封禁',{exact:true}).count(),1);
  assert.equal(await card.getByText('演示内部调查备注',{exact:true}).count(),0);
  assert.equal(await card.getByRole('button',{name:'重新发布',exact:true}).count(),0);
  await c.goto(user('mine','&panel=submissions'));
  const submission=c.getByRole('article').filter({hasText:title});
  await submission.getByText(/投稿资格 待核对.*奖励 已到账 50 积分/).waitFor();
  const afterBan=await c.evaluate(id=>JSON.parse(localStorage.getItem('cp-activity-submissions')).find(r=>r.id===id),row.id);
  assert.equal(afterBan.reward,'issued');
  assert.equal(afterBan.revokedAt,undefined);
  await b.bringToFront();
  await b.getByRole('button',{name:'追回原奖励',exact:true}).click();
  const recover=b.getByRole('dialog',{name:'确认原奖励资格失效'});
  const lesson=recover.getByRole('radio',{name:'生图挑战 · 原发 50 分 · 可追回 '+remaining+' 分',exact:true});
  await lesson.check();
  await recover.getByRole('textbox',{name:/资格失效原因/}).fill('复核后确认原投稿奖励资格失效');
  await recover.getByRole('button',{name:'确认追回',exact:true}).click();
  await b.getByText('已结清，本次实际追回 '+remaining+' 分',{exact:true}).waitFor();
  await b.reload();
  await b.getByText('已结清 · 实扣 '+remaining+' 分',{exact:false}).waitFor();
  assert.equal(await b.getByRole('button',{name:'追回原奖励',exact:true}).count(),0);
  await c.reload();
  await submission.getByText(remaining===0?/奖励 已结清，未扣分/:/奖励 已追回 30 分/).waitFor();
  const settled=await c.evaluate(id=>JSON.parse(localStorage.getItem('cp-activity-submissions')).find(r=>r.id===id),row.id);
  assert.equal(settled.revokedPoints,remaining);
  assert.equal(settled.reward,'revoked');
  return '先封禁，资格待核对且积分无变化；选中原奖励后只实扣 '+remaining+' 分，差额一次结清';
});

await review('待审评论经后台发布且只计一次',async(c,b)=>{
  const comment='浏览器审核演示评论，仅投一次';
  await c.goto(user('work','&item=sea&discussion=1'));
  const heading=c.locator('.reading-comments h2');
  const before=Number((await heading.textContent()).match(/\d+/)?.[0]);
  await c.locator('#reading-comment-input').fill(comment);
  await c.getByRole('button',{name:/发送|发表评论|提交评论/}).first().click();
  await c.getByText('1 条本人评论等待审核',{exact:true}).waitFor();
  assert.equal(await c.getByText(comment,{exact:true}).count(),0);
  await b.goto(admin('comments'));
  await b.bringToFront();
  await b.getByRole('row').filter({hasText:comment}).getByRole('button',{name:'审核',exact:true}).click();
  await b.getByRole('dialog').getByRole('button',{name:/提\s*交/}).click();
  await c.getByText(comment,{exact:true}).waitFor();
  assert.equal(await c.getByText(comment,{exact:true}).count(),1);
  assert.equal(Number((await heading.textContent()).match(/\d+/)?.[0]),before+1);
  await c.reload();
  await c.getByText(comment,{exact:true}).waitFor();
  assert.equal(Number((await heading.textContent()).match(/\d+/)?.[0]),before+1);
  return '待审核时公开数不变，通过后只增加一条，浏览器刷新也不累加';
});

await review('同一作品可参加两个活动，同一期不会重复奖励',async(c)=>{
  const config=(code,name,points)=>({code,name,type:'long_term',cover_url:'/home-prototype/sea.png',description:'验证同一已公开作品可追加多个活动。',start_time:'',end_time:'',max_points:points,sort_order:95,is_featured:false,status:'进行中',unlock_rule:{requires:[],period_code:'review-period'},
    extra_config:{publish_config:{biz_type:'work',content_types:[2],media_types:['image'],required_topic:false,required_category:false,required_model:false,required_scene:false,topic_codes:[],category_codes:[],model_codes:[],scene_codes:[],min_image_count:1,min_video_count:0,title_min_len:0,require_join_token:false}},
    tasks:[{task_code:'review-work',name:'投稿一件图片作品',description:'独立试算本活动奖励',event_type:'work.publish',target_count:1,reward_points:points,expire_days:30,reward_dispatch_mode:'realtime',sort_order:1,cta_text:'投稿',cta_route:'/publish',event_filter:{content_types:[2]},quota_rule:{scope:'per_period',limit:1},validation_rule:{}}]});
  await c.goto(user('mine','&panel=content'));
  await c.evaluate(configs=>localStorage.setItem('bp-op-event-configs',JSON.stringify({drafts:configs,published:configs})),[config('review_activity_a','活动甲',31),config('review_activity_b','活动乙',47)]);
  await c.reload();
  async function select(code){
    await c.locator('summary[aria-label="管理旧照修复练习"]').click();
    await c.getByRole('button',{name:'追加投稿',exact:true}).click();
    const drawer=c.getByRole('dialog',{name:'追加投稿'});
    await drawer.getByRole('combobox').selectOption(code);
    return drawer;
  }
  for(const code of ['review_activity_a','review_activity_b']){
    const drawer=await select(code);
    await drawer.getByRole('button',{name:'确认投稿',exact:true}).click();
    await drawer.waitFor({state:'hidden'});
    await c.reload();
  }
  const repeat=await select('review_activity_a');
  await repeat.getByText('本作品已参加本活动本期',{exact:true}).waitFor();
  assert.equal(await repeat.getByRole('button',{name:'确认投稿',exact:true}).isEnabled(),false);
  const awards=await c.evaluate(()=>JSON.parse(localStorage.getItem('cp-activity-submissions')).map(record=>[record.activityCode,record.contentId,record.awardPoints]));
  assert.deepEqual(awards,[['review_activity_b','published',47],['review_activity_a','published',31]]);
  return '同一作品分别在活动甲、乙获得 31/47 分，同场同期再次操作被阻止';
});

await review('作品封面跨页与返回原列表行',async(c,b)=>{
  await b.goto(admin('works'));
  await b.bringToFront();
  await b.getByRole('button',{name:'第1页',exact:true}).waitFor();
  const firstPage=await b.locator('[data-work-row]').evaluateAll(rows=>rows.map(row=>row.dataset.workRow));
  await b.getByRole('button',{name:/^预览封面 /}).last().click();
  const lightbox=b.getByRole('dialog',{name:'封面大图'});
  await lightbox.getByRole('button',{name:'下一张'}).click();
  await lightbox.getByRole('button',{name:'查看当前作品'}).click();
  await b.waitForURL(/page=work-detail/);
  const id=new URL(b.url()).searchParams.get('id');
  assert.ok(id&&!firstPage.includes(id),'下一张应该跨到下一页');
  await b.getByRole('button',{name:/返回作品列表/}).click();
  await b.waitForURL(/page=works/);
  await b.waitForFunction(id=>document.activeElement?.closest('[data-work-row]')?.dataset.workRow===id,id);
  assert.equal(await b.getByRole('button',{name:'第2页',exact:true}).getAttribute('class'),'current');
  return '第 1 页最后一张打开下一页封面，回到列表保留第 2 页并聚焦对应作品';
});

await browser.close();
console.log(JSON.stringify({origin,results,errors},null,2));
if(errors.length||results.some(row=>!row.passed))process.exitCode=1;
