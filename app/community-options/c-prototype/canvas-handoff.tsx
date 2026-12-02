'use client';
import {useEffect,useState} from 'react';
import './canvas-handoff.css';
import {prototypeStore as store} from './storage';

type Props={state:string;go:(target:string)=>void;inbound?:boolean};
type Phase='connecting'|'ready'|'expired'|'missing'|'account-mismatch'|'failed'|'timeout';

function initialPhase(state:string,inbound:boolean):Phase {
 if(state==='success')return 'ready';
 if(state==='timeout'||state==='failed'||state==='expired'||state==='account-mismatch'||state==='missing')return state;
 return inbound?'missing':'connecting';
}

export function CanvasHandoff({state,go,inbound=false}:Props){
 const [phase,setPhase]=useState(()=>initialPhase(state,inbound));
 useEffect(()=>setPhase(initialPhase(state,inbound)),[state,inbound]);
 useEffect(()=>{
   if(phase!=='connecting')return;
   const timer=window.setTimeout(()=>setPhase('ready'),450);
   return()=>window.clearTimeout(timer);
 },[phase]);
 const origin=typeof window==='undefined'?null:new URLSearchParams(location.search).get('from')||store.getItem('cp-canvas-origin');
 const returnTarget=origin&&['create','mine','home','create-result'].includes(origin.split('?')[0])?origin:'home';
 const back=()=>go(returnTarget);
 const titles:Record<Phase,string>=inbound?
  {connecting:'正在核对返回入口',ready:'演示返回已完成',expired:'返回入口已过期',missing:'请从 MakeNow 返回社区','account-mismatch':'账号绑定需要核对',failed:'暂时无法返回社区',timeout:'核对返回入口超时'}:
  {connecting:'正在演示连接',ready:'可以打开 MakeNow',expired:'入口已过期',missing:'请重新打开画布入口','account-mismatch':'请使用原社区账号',failed:'暂时无法连接画布',timeout:'连接等待超时'};
 const descriptions:Record<Phase,string>=inbound?
  {connecting:'正在读取演示返回信息。',ready:'演示返回流程已完成，可以继续查看社区内容。',expired:'从 MakeNow 再次选择返回社区，获取新的入口。',missing:'当前链接缺少返回信息，可从画布重新进入。','account-mismatch':'此入口关联了另一社区账号。可登录原账号，或先核对绑定关系。',failed:'返回信息暂时无法确认，可重试或返回原页面。',timeout:'本次返回结果尚未确认，可先返回原页面。'}:
  {connecting:'正在演示从社区到画布的连接。',ready:'在新标签页打开 MakeNow。当前账号、素材和费用以 MakeNow 内的实际状态为准。',expired:'请重新连接后再打开画布。',missing:'请从社区的创作入口重新进入。','account-mismatch':'请核对社区账号后再连接。当前页面保留此前输入。',failed:'暂未建立连接，可重试或返回原页面。',timeout:'本次连接结果尚未确认，可先返回原页面。'};
 return <section className={'cw-handoff'+(inbound?' cw-handoff-inbound':'')} aria-live="polite" aria-busy={phase==='connecting'}>
  <img src="/home-prototype/brand-logo.svg" alt="多元拾光"/>
  <p className="cw-handoff-scope">二期预览 · 模拟账号交接</p>
  <h2>{titles[phase]}</h2><p>{descriptions[phase]}</p>
  {phase==='ready'?(inbound?<button className="cw-cta" onClick={back}>继续浏览</button>:<a className="cw-cta" target="_blank" rel="noopener noreferrer" href="https://dream.ai666.net/">打开 MakeNow <span aria-hidden="true">↗</span></a>):phase!=='connecting'&&phase!=='timeout'&&<button className="cw-cta" onClick={()=>setPhase('connecting')}>重新连接</button>}
  {inbound&&phase==='account-mismatch'&&<button onClick={()=>{store.setItem('cp-return',returnTarget);go('login');}}>登录原账号</button>}
  <button onClick={back}>{phase==='connecting'?'取消并返回':'返回原页面'}</button>
  {typeof window!=='undefined'&&new URLSearchParams(location.search).get('review')==='1'&&<details><summary>互通状态示例</summary>{(['connecting','ready','expired','account-mismatch','failed','timeout','missing'] as const).map(key=><button key={key} onClick={()=>setPhase(key)}>{titles[key]}</button>)}</details>}
 </section>;
}
