import type {ManagedUser} from './user-management';

type Binding={id:string;type:string;group:string;label:string};
type Holdings={assets:Record<string,number>;bindings:Binding[];newcomer:number};
function holdings(u:ManagedUser):Holdings{
  if(u.mergeHoldings)return u.mergeHoldings as Holdings;
  const paired=['U-DEMO-101','U-DEMO-102'].includes(u.id);
  return {assets:{作品:paired?2:1,帖子:1},newcomer:20,bindings:[{id:'phone-'+u.id,type:'手机号',group:paired?'pair-101-102':u.id,label:'手机号 · '+u.name},{id:'wx-'+u.id,type:'微信',group:'wx-'+u.id,label:'微信 · '+u.name}]};
}
export function previewMerge(users:ManagedUser[],ids:string[],keep:string,choice:Record<string,string>){
  const unique=[...new Set(ids)];
  if(unique.length<2||!unique.includes(keep))throw Error('请选择至少两个账号，并指定保留账号');
  const rows=unique.map(id=>{const u=users.find(row=>row.id===id);if(!u)throw Error('账号资料已更新，请重新选择');return u;});
  rows.sort((a,b)=>Number(b.id===keep)-Number(a.id===keep));
  const blockers:string[]=[],assets:Record<string,number>={},bindings:Record<string,Binding[]>={},chosen:Record<string,string>={},related=new Set<string>(),expiries:Record<string,number>={};
  let points=0,duplicate=0;
  for(const row of rows){
    const h=holdings(row),deduction=row.id===keep?0:Math.min(h.newcomer,row.points);
    duplicate+=deduction;points+=row.points-deduction;
    if(row.status!=='正常'||row.kind!=='普通用户')blockers.push(row.id+' 当前无法合并，请核对账号状态');
    for(const [label,n] of Object.entries(h.assets))assets[label]=(assets[label]||0)+n;
    let remaining=row.points-deduction;
    const credits=row.ledger.filter(l=>l.change>0).sort((a,b)=>b.expires.localeCompare(a.expires));
    for(const credit of credits){const sum=Math.min(remaining,credit.change);if(sum){const key=credit.expires||'永久';expiries[key]=(expiries[key]||0)+sum;remaining-=sum;}}
    if(remaining)expiries['永久']=(expiries['永久']||0)+remaining;
    for(const b of h.bindings){
      (bindings[b.type]||=[]).push(b);if(!chosen[b.type]||choice[b.type]===b.id)chosen[b.type]=b.id;
      for(const u of users)if(!unique.includes(u.id)&&u.status==='正常'&&holdings(u).bindings.some(other=>b.group===other.group))related.add(u.id);
    }
  }
  if(related.size)blockers.push('还有账号共用登录方式，请先加入关联账号 '+[...related].join('、'));
  const keptBindings=Object.values(bindings).flat().filter(b=>chosen[b.type]===b.id);
  return {keep,ids:unique,points,duplicate,assets,bindings,chosen,blockers,related:[...related],expiries,
    holdings:{assets,bindings:keptBindings,newcomer:holdings(rows[0]).newcomer},
    signature:JSON.stringify([rows.map(u=>[u.id,u.status,u.kind,u.points,u.ledger,holdings(u)]),keep,chosen,[...related]])};
}
export type MergePlan=ReturnType<typeof previewMerge>;
