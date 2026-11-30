'use client';
import {useEffect,useState} from 'react';
import {prototypeStore as store} from './storage';

export function CanvasHandoff({state,go}:{state:string;go:(s:string)=>void}){
 const [phase,setPhase]=useState(['failed','expired','account-mismatch'].includes(state)?state:'connecting');
 useEffect(()=>{if(phase!=='connecting')return;const timer=window.setTimeout(()=>setPhase('ready'),450);return()=>window.clearTimeout(timer);},[phase]);
 const back=()=>go(store.getItem('cp-canvas-origin')==='create'?'create':'home');
 return <section className="cw-handoff"><img src="/home-prototype/brand-logo.svg" alt="多元拾光"/><h2>{phase==='connecting'?'正在同步账号':phase==='ready'?'可以进入 MakeNow 画布':phase==='expired'?'入口已过期':phase==='account-mismatch'?'请使用原社区账号':'暂时无法连接画布'}</h2>
 <p>{phase==='ready'?'已完成演示账号的交接，可以返回社区或另开画布。':phase==='connecting'?'请稍候，正在核对社区登录状态。':'原来的创作草稿仍保留，可以重新连接。'}</p>
 {phase==='ready'?<a className="cw-cta" target="_blank" rel="noopener noreferrer" href="https://dream.ai666.net/">打开 MakeNow ↗</a>:phase!=='connecting'&&<button onClick={()=>setPhase('connecting')}>重新连接</button>}<button onClick={back}>返回社区</button></section>;
}
