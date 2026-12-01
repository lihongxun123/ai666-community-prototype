'use client';
import {useEffect,useState} from 'react';
import './canvas-handoff.css';
import {prototypeStore as store} from './storage';

type Props={state:string;go:(target:string)=>void;inbound?:boolean};
export function CanvasHandoff({state,go,inbound=false}:Props){
 const initial=()=>state==='success'?'ready':['failed','expired','account-mismatch','missing'].includes(state)?state:inbound?'missing':'connecting';
 const [phase,setPhase]=useState(initial);
 useEffect(()=>setPhase(initial()),[state,inbound]);
 useEffect(()=>{
   if(phase!=='connecting')return;
   const timer=window.setTimeout(()=>setPhase('ready'),450);
   return()=>window.clearTimeout(timer);
 },[phase]);
 const back=()=>go(store.getItem('cp-canvas-origin')==='create'?'create':'home');
 const titles:Record<string,string>=inbound?
  {connecting:'正在返回社区',ready:'已回到多元拾光',expired:'返回入口已过期',missing:'请从 MakeNow 返回社区','account-mismatch':'账号绑定需要核对',failed:'暂时无法返回社区'}:
  {connecting:'正在同步账号',ready:'可以进入 MakeNow 画布',expired:'入口已过期',missing:'请重新打开画布入口','account-mismatch':'请使用原社区账号',failed:'暂时无法连接画布'};
 const descriptions:Record<string,string>=inbound?
  {connecting:'正在核对回到社区的账号。',ready:'演示账号已确认，可以继续查看社区内容。',expired:'从 MakeNow 再次选择返回社区，获取新的入口。',missing:'当前链接缺少返回信息，可从画布重新进入。','account-mismatch':'此入口关联了另一社区账号。可登录原账号，或先核对绑定关系。',failed:'返回信息暂时无法确认，可以重试或回到社区。'}:
  {connecting:'请稍候，正在核对社区登录状态。',ready:'已完成演示账号的交接，可以返回社区或另开画布。',expired:'请重新连接后再打开画布。',missing:'请从社区的创作入口重新进入。','account-mismatch':'请使用原社区账号重新连接，原来的创作草稿仍保留。',failed:'连接暂时未成功，原来的创作草稿仍保留。'};
 return <section className={"cw-handoff"+(inbound?" cw-handoff-inbound":"")} aria-live="polite">
  <img src="/home-prototype/brand-logo.svg" alt="多元拾光"/>
  <h2>{titles[phase]}</h2><p>{descriptions[phase]}</p>
  {phase==='ready'?(inbound?<button className="cw-cta" onClick={()=>go('home')}>进入社区</button>:<a className="cw-cta" target="_blank" rel="noopener noreferrer" href="https://dream.ai666.net/">打开 MakeNow ↗</a>):phase!=='connecting'&&<button onClick={()=>setPhase('connecting')}>重新连接</button>}
  {inbound&&phase==='account-mismatch'&&<button onClick={()=>{store.setItem('cp-return','home');go('login');}}>登录原账号</button>}
  <button onClick={back}>返回社区</button>
  {typeof window!=='undefined'&&new URLSearchParams(location.search).get('review')==='1'&&<details><summary>互通状态示例</summary>{['connecting','ready','expired','account-mismatch','failed','missing'].map(key=><button key={key} onClick={()=>setPhase(key)}>{titles[key]}</button>)}</details>}
 </section>;
}