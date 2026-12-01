'use client';
import {useState} from 'react';
import cases from './continuity-cases.json';

function RecoveryExample(){
 const [original,setOriginal]=useState(100),[used,setUsed]=useState(70),[balance,setBalance]=useState(80),[expired,setExpired]=useState(false),[receipt,setReceipt]=useState<number|null>(null);
 const recover=expired?0:Math.min(Math.max(0,original-used),balance);
 return <div className="rule-example">{[['原奖励',original,setOriginal],['已经使用',used,setUsed],['当前可用余额',balance,setBalance]].map(([label,value,set])=><label key={String(label)}>{String(label)}<input aria-label={String(label)} type="number" min="0" disabled={receipt!==null} value={Number(value)} onChange={e=>(set as (n:number)=>void)(Math.max(0,Number(e.target.value)))}/></label>)}<label><input type="checkbox" checked={expired} disabled={receipt!==null} onChange={e=>setExpired(e.target.checked)}/>原积分已过期</label>
 <button onClick={()=>setReceipt(receipt??recover)}>确认追回</button><button onClick={()=>setReceipt(null)}>重新试算</button><output>{receipt===null?'最多可追回 '+recover+' 分':'原奖已结清，实扣 '+receipt+' 分，剩余 '+(balance-receipt)+' 分。重复确认沿用本次结果。'}</output></div>;
}
function AwardExample({featured}:{featured:boolean}){
 const [selected,setSelected]=useState<string[]>(['甲的第一件作品','甲的第二件作品','乙的作品']),[awards,setAwards]=useState<Record<string,number>>({}),[custom,setCustom]=useState(60),[limit,setLimit]=useState(2),[period,setPeriod]=useState('第一期');
 const works=['甲的第一件作品','甲的第二件作品','甲的第三件作品','乙的作品'];
 const grant=()=>{setAwards(old=>{const next={...old};for(const work of selected){const author=work[0],key=featured?'精选/'+author+'/'+work:period+'/投稿奖/'+author;if(key in next)continue;if(featured&&Object.keys(next).filter(k=>k.startsWith('精选/'+author+'/')).length>=limit)continue;next[key]=featured?20:author==='乙'?custom:100;}return next;});};
 return <div className="rule-example"><fieldset><legend>投稿作品</legend>{works.map(w=><label key={w}><input type="checkbox" checked={selected.includes(w)} onChange={e=>setSelected(e.target.checked?[...selected,w]:selected.filter(x=>x!==w))}/>{w}</label>)}</fieldset>
 {featured?<label>每人最多获奖次数<input type="number" min={1} value={limit} onChange={e=>setLimit(Math.max(1,+e.target.value))}/></label>:<><label>期次<select value={period} onChange={e=>setPeriod(e.target.value)}><option>第一期</option><option>第二期</option></select></label><label>乙的积分<input type="number" min={0} value={custom} onChange={e=>setCustom(Math.max(0,+e.target.value))}/></label></>}
 <button onClick={grant}>{featured?'确认精选':'确认发奖'}</button><output>{Object.keys(awards).length?'已入账 '+Object.keys(awards).length+' 笔，共 '+Object.values(awards).reduce((s,n)=>s+n,0)+' 分':'尚未发奖'}</output>{Object.entries(awards).map(([key,n])=><small key={key}>{key}　+{n}</small>)}</div>;
}
export function ProductRules({page}:{page:string}){
 const rows=cases.filter(c=>c.pages.includes(page));if(!rows.length)return null;
 return <details className="cw-product-rules"><summary>查看产品规则（{rows.length}）</summary>{rows.map(r=><details key={r.id}><summary>{r.id}　{r.title}</summary><p>{r.rule}</p>{r.example&&<p>{r.example}</p>}{r.id==='05'?<RecoveryExample/>:r.id==='04'||r.id==='09'?<AwardExample featured={r.id==='09'}/>:null}<small>{r.priorStatus}</small></details>)}</details>;
}
