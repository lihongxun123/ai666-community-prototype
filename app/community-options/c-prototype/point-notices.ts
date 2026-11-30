'use client';
import {useSyncExternalStore} from 'react';
import {currentAccountId,isAccountSessionActive} from '../active-account';
import {personalPointsSample} from './personal-benefits-data';

type Notice={id:string;type:string;title:string;detail:string;time:string;target:string};
function listen(change:()=>void){
  const events=['storage','white-accounts','community-membership-updated','cp-task-change','bp-operations-change','popstate'];
  events.forEach(name=>window.addEventListener(name,change));
  return ()=>events.forEach(name=>window.removeEventListener(name,change));
}
function fromEntry(reader:string,id:string,amount:number,reason:string,time:string):Notice{
  return {id:'account-points:'+reader+':'+id,type:'通知',title:amount>0?'积分已到账':'积分扣减通知',
    detail:(amount>0?'+':'')+amount+' 积分 · '+reason,time,target:'points'};
}
export function readPointNotices():Notice[]{
  if(typeof window==='undefined'||!isAccountSessionActive())return [];
  const reader=currentAccountId();
  return personalPointsSample().rows
    .filter(r=>r.id!=='opening'&&r.points!==null&&r.points!==0&&['已到账','已扣除','已完成','费用已结算','已到期'].includes(r.status))
    .map(r=>fromEntry(reader,r.id,r.points!,r.title,r.date));
}
export function usePointNotices():Notice[]{
  return JSON.parse(useSyncExternalStore(listen,()=>JSON.stringify(readPointNotices()),()=>'[]'));
}
