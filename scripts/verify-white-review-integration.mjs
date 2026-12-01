import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.WHITE_QA_PLAYWRIGHT||'playwright');
const origin=process.env.WHITE_QA_ORIGIN||'http://127.0.0.1:3180';
const evidence=path.resolve('design-notes/white-integration-20261130/evidence/review');
await fs.mkdir(evidence,{recursive:true});
const browser=await chromium.launch({channel:process.env.WHITE_QA_BROWSER||'chrome'});
const results=[];
async function check(name,run){
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await context.newPage();page.setDefaultTimeout(12000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 try{await run(page);assert.deepEqual(errors,[]);results.push({name,passed:true});}
 catch(error){results.push({name,passed:false,error:error.message.slice(0,800),url:page.url(),screen:(await page.locator('body').innerText()).slice(-450)});}
 finally{await context.close();}
}
const c=(page,extra='')=>origin+'/community-options/c-prototype?page='+page+'&device=pc'+extra;
await check('顶部新标签直达外部价格，站内从模型直通车进入',async page=>{
 await page.goto(c('home'));const link=page.getByRole('link',{name:'模型广场',exact:true});
 await link.waitFor();assert.equal(await link.getAttribute('href'),'https://duoyuanx.com/pricing');
 assert.equal(await link.getAttribute('target'),'_blank');
 await page.getByRole('button',{name:/模型直通车/}).click();await page.locator('.cw-model-grid').waitFor();
 assert.equal(new URL(page.url()).searchParams.get('page'),'model-plaza');
});
await check('站内目录含运营图、同源分类计数及指定模型',async page=>{
 await page.goto(c('model-plaza','&model=midjourney'));
 await page.locator('.cw-model-grid').waitFor();await page.locator('.cw-model-banner').waitFor();
 assert.equal(await page.locator('.cw-model-direct a').getAttribute('href'),'https://ai.ai666.net/pricing/midjourney');
 assert.equal(Number(await page.locator('nav[aria-label="模型类型"] button').first().locator('small').innerText()),await page.locator('.cw-model-card').count());
 await page.screenshot({path:path.join(evidence,'model-directory.png'),animations:'disabled'});
});
await check('官方模板的话题、分页及原作品返回',async page=>{
 await page.goto(c('official-templates'));await page.locator('.cw-template').first().waitFor();
 await page.getByRole('navigation',{name:'模板分页'}).waitFor();
 const choices=page.getByRole('combobox',{name:'按话题筛选模板'}),options=await choices.locator('option').allTextContents();
 if(options.length>1)await choices.selectOption({label:options[1]});
 const title=await page.locator('.cw-template-title').first().innerText();
 await page.locator('.cw-template-title').first().click();
 await page.waitForURL(url=>url.searchParams.get('page')==='work');
 await page.goBack();await page.locator('.cw-template-title').first().waitFor();
 assert.equal(await page.locator('.cw-template-title').first().innerText(),title);
 if(options.length>1)assert.equal(await choices.locator('option:checked').innerText(),options[1]);
});
await check('旧活动编码、读取失败与原表单重试',async page=>{
 await page.goto(origin+'/works/publish?activity_code=prompt&review_error=1&preview=mobile');
 await page.getByRole('heading',{name:'活动规则暂时未能读取，请重试。'}).waitFor();
 await page.getByRole('button',{name:'重新读取活动规则'}).click();
 await page.waitForURL(url=>url.searchParams.get('page')==='post-edit');
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('cp-activity-code')),'prompt_co_creation');
 await page.locator('[data-field=title]').waitFor();
});
await check('MakeNow回社区的缺信息、过期、成功与绑定冲突',async page=>{
 await page.goto(origin+'/landing/platform-handoff');await page.getByRole('heading',{name:'请从 MakeNow 返回社区'}).waitFor();
 await page.goto(origin+'/landing/platform-handoff?state=expired');await page.getByRole('heading',{name:'返回入口已过期',exact:true}).waitFor();
 await page.getByRole('button',{name:'重新连接'}).click();await page.getByRole('heading',{name:'已回到多元拾光'}).waitFor();
 await page.getByRole('button',{name:'进入社区',exact:true}).click();await page.waitForURL(url=>url.searchParams.get('page')==='home');
 await page.goto(origin+'/landing/platform-handoff?state=account-mismatch');await page.getByRole('button',{name:'登录原账号'}).waitFor();
});
await check('旧手机入口对应活动和生成类型',async page=>{
 const matrix=JSON.parse(await fs.readFile('design-notes/white-integration-20261130/coverage.json','utf8'));
 const target=source=>matrix.prototype.find(row=>row.source===source).target;
 for(const [source,title] of [['mobile-tasks.html','新手任务'],['mobile-campaign-detail.html','生图挑战']]){
  await page.goto(origin+target(source));await page.locator('.cp-body').waitFor();assert.ok((await page.locator('.cp-body').innerText()).includes(title));
 }
 await page.goto(origin+target('mobile-create-video.html'));await page.locator('.lw-workbench').waitFor();
 assert.match(await page.locator('.cp-body').innerText(),/视频生成/);
});
await browser.close();
const report={origin,checkedAt:new Date().toISOString(),results};
await fs.writeFile(path.join(evidence,'integration.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(results.some(row=>!row.passed))process.exitCode=1;
