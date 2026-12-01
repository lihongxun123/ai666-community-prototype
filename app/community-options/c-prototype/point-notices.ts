'use client';
import {useSyncExternalStore} from 'react';
import {currentAccountId,isAccountSessionActive} from '../active-account';
import {pointAccount} from './point-account';

type Notice={id:string;type:string;title:string;detail:string;time:string;target:string};
function listen(change:()=>void){
  const events=['storage','white-accounts','community-membership-updated','cp-task-change','bp-operations-change','popstate'];
  events.forEach(name=>window.addEventListener(name,change));
  return ()=>events.forEach(name=>window.removeEventListener(name,change));
}
function fromEntry(reader:string,id:string,amount:number,reason:string,time:string):Notice{
  return {id:'account-points:'+reader+':'+id,type:'通知',title:amount>0?'积分已到账':reason.includes('追回')?'积分追回通知':'积分扣减通知',
    detail:(amount>0?'+':'')+amount+' 积分 · '+reason,time,target:'points'};
}
export function readPointNotices():Notice[]{
  if(typeof window==='undefined'||!isAccountSessionActive())return [];
  const reader=currentAccountId();
  const effectiveAt = Date.parse('2026-11-30T00:00:00+08:00');
  return pointAccount(Date.now(),reader).events
    .filter(row=>row.at>=effectiveAt&&row.id!=='opening'&&!row.displayOnly&&row.delta!==0
      &&(!row.status||['已到账','已扣除','已完成','费用已结算','已到期'].includes(row.status)))
    .map(row=>fromEntry(reader,row.id,row.delta,row.title,new Date(row.at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})));
}
export function usePointNotices():Notice[]{
  return JSON.parse(useSyncExternalStore(listen,()=>JSON.stringify(readPointNotices()),()=>'[]'));
}
