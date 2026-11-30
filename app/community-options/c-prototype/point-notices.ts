'use client';
import {useSyncExternalStore} from 'react';
import {currentReader} from '../targeted-notices';
import {personalPointsSample} from './personal-benefits-data';

type Entry={id:string;change:number;kind:string;publicReason?:string;date:string};
type Account={id:string;ledger?:Entry[]};
type Notice={id:string;type:string;title:string;detail:string;time:string;target:string};
function listen(change:()=>void){
  const events=['storage','white-accounts','community-membership-updated','cp-task-change','popstate'];
  events.forEach(name=>window.addEventListener(name,change));
  return ()=>events.forEach(name=>window.removeEventListener(name,change));
}
function fromEntry(reader:string,id:string,amount:number,reason:string,time:string):Notice{
  return {id:'account-points:'+reader+':'+id,type:'通知',title:amount>0?'积分已到账':'积分扣减通知',
    detail:(amount>0?'+':'')+amount+' 积分 · '+reason,time,target:'points'};
}
export function readPointNotices():Notice[]{
  if(typeof window==='undefined')return [];
  const reader=currentReader();
  if(reader==='U-DEMO-101')return personalPointsSample().rows
    .filter(r=>r.id!=='opening'&&r.points!==null&&r.points!==0&&['已到账','已扣除','已完成','费用已结算'].includes(r.status))
    .map(r=>fromEntry(reader,r.id,r.points!,r.title,r.date));
  try{
    const users:Account[]=JSON.parse(localStorage.getItem('research-b-platform-v1')||'{}').users||[];
    return (users.find(row=>row.id===reader)?.ledger||[])
      .filter(row=>row.id.startsWith('LP-DEMO-')&&row.change!==0)
      .map(row=>({...fromEntry(reader,row.id,row.change,row.publicReason||row.kind,row.date),target:''}));
  }catch{return [];}
}
export function usePointNotices():Notice[]{
  return JSON.parse(useSyncExternalStore(listen,()=>JSON.stringify(readPointNotices()),()=>'[]'));
}
