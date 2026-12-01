import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const dir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../design-notes/white-integration-20261130');
const map=JSON.parse(await fs.readFile(path.join(dir,'coverage.json'),'utf8'));
const base=process.env.WHITE_QA_ORIGIN||'http://127.0.0.1:3180';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.WHITE_QA_PLAYWRIGHT||'playwright');
const browser=await chromium.launch({headless:true,...process.env.WHITE_QA_BROWSER&&{channel:process.env.WHITE_QA_BROWSER}});
const targets=[...new Set(map.prototype.map(x=>x.target))],results=[],pending=[...targets];
async function worker(){
 const ctx=await browser.newContext();const p=await ctx.newPage();p.setDefaultTimeout(10000);
 while(pending.length){
  const target=pending.shift(),mobile=target.includes('device=mobile'),width=mobile?390:1440;
  const errors=[];const onError=e=>errors.push(e.message);p.on('pageerror',onError);
  try{
   await p.setViewportSize({width,height:mobile?844:900});const response=await p.goto(base+target,{waitUntil:'domcontentloaded'});
   assert.ok(response&&response.ok(),'HTTP '+response?.status());
   await p.waitForFunction(()=>!!document.querySelector('.cp-body,.hp-root,.mh-root,.bp-main main,[data-page="home"]'));
   await p.waitForFunction(()=>{const el=document.querySelector('.cp-body,.bp-main main,.hp-root,.mh-root,[data-page="home"]');return el&&el.textContent.trim().length>2;});
   const info=await p.evaluate(()=>{const main=document.querySelector('.cp-body,.bp-main main,.hp-root,.mh-root,[data-page="home"]');return {sample:main.innerText.trim().replace(/\s+/g,' ').slice(0,90),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),landing:new URL(location.href).searchParams.get('page')};});
   assert.ok(!/^(页面暂不可访问|页面不存在|404|Application error|Internal Server Error)/.test(info.sample),info.sample);
   assert.equal(info.overflow,0,'horizontal overflow '+info.overflow);assert.deepEqual(errors,[]);
   results.push({target,passed:true,...info});
  }catch(e){results.push({target,passed:false,failure:e.message.slice(0,240),sample:(await p.locator('body').innerText()).slice(0,130)});}
  p.off('pageerror',onError);
 }
 await ctx.close();
}
await Promise.all([worker(),worker(),worker()]);
await browser.close();
results.sort((a,b)=>a.target.localeCompare(b.target));
const report={origin:base,checkedAt:new Date().toISOString(),sourceEntries:map.prototype.length,distinctTargets:targets.length,passed:results.filter(r=>r.passed).length,results};
await fs.mkdir(path.join(dir,'evidence'),{recursive:true});await fs.writeFile(path.join(dir,'evidence/routes.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({sourceEntries:report.sourceEntries,distinctTargets:report.distinctTargets,passed:report.passed,failures:results.filter(r=>!r.passed)},null,2));
if(report.passed!==targets.length)process.exitCode=1;
