import type {AccountAssets,AccountBinding,AccountPointBatch} from '../active-account';
import type {ManagedUser} from './user-management';

function holdings(user:ManagedUser):AccountAssets {
  if(user.mergeHoldings) return user.mergeHoldings;
  const paired=['U-DEMO-101','U-DEMO-102'].includes(user.id);
  const bindings:AccountBinding[]=[
    {id:'phone-'+user.id,type:'手机号',group:paired?'pair-101-102':user.id,label:'手机号 · '+user.name},
    {id:'wx-'+user.id,type:'微信',group:'wx-'+user.id,label:'微信 · '+user.name},
  ];
  if(user.id==='U-DEMO-101')bindings.push({id:'makenow-'+user.id,type:'MakeNow',group:'makenow-'+user.id,label:'MakeNow · '+user.name});
  return {assets:{作品:paired?2:1,帖子:1,生成记录:paired?1:0,兑换记录:paired?1:0,有效活动记录:1,使用中权益:user.id==='U-DEMO-101'?1:0,历史积分流水:user.ledger.length},bindings,newcomer:20,origins:[user.id]};
}
function validExpiry(expires:string,now:number):boolean {
  if(!expires||expires==='永久')return true;
  const date=Date.parse(/^\d{4}-\d{2}-\d{2}(?: |$)/.test(expires)?expires.replace(' ','T')+(expires.length===10?'T23:59:59+08:00':'+08:00'):expires);
  return Number.isFinite(date)&&date>now;
}
function expiryOrder(batch:AccountPointBatch){
  return !batch.expires||batch.expires==='永久'?'9999':batch.expires;
}
export function consumePointBatches(batches:AccountPointBatch[],amount:number,newcomer=false) {
  let remaining=amount;
  const eligible=batches.filter(batch=>!newcomer||/新手|新人|初始演示余额/.test(batch.kind));
  for (const batch of eligible.sort((a,b)=>expiryOrder(a).localeCompare(expiryOrder(b)))) {
    const taken=Math.min(remaining,batch.points);
    batch.points-=taken;
    remaining-=taken;
    if(!remaining)break;
  }
  return amount-remaining;
}
export function availableAccountPointBatches(user:ManagedUser,now=Date.now()):AccountPointBatch[] {
  if(user.pointBatches)return user.pointBatches.filter(b=>validExpiry(b.expires,now)).map(b=>({...b}));
  const credit:AccountPointBatch[]=user.ledger.filter(l=>!l.archived&&l.change>0).map(l=>({id:l.id,points:Math.max(0,l.remaining??l.change),expires:l.expires,kind:l.kind}));
  const deductions=user.ledger.filter(l=>!l.archived&&l.change<0).reduce((sum,l)=>sum-l.change,0);
  if(credit.length===0&&user.points>0)return [{id:user.id+'-opening',points:user.points,expires:'',kind:'初始演示余额'}];
  consumePointBatches(credit,deductions);
  consumePointBatches(credit,Math.max(0,credit.reduce((sum,b)=>sum+b.points,0)-user.points));
  return credit.filter(b=>b.points>0&&validExpiry(b.expires,now));
}
function previewAccount(row:ManagedUser,keep:string,now:number){
  const batches=availableAccountPointBatches(row,now);
  const available=batches.reduce((sum,b)=>sum+b.points,0);
  const deducted=row.id===keep?0:consumePointBatches(batches,holdings(row).newcomer,true);
  return {id:row.id,name:row.name,date:row.date,available,deducted,net:available-deducted,assets:holdings(row).assets,batches:batches.filter(b=>b.points>0)};
}

export function previewMerge(users:ManagedUser[],ids:string[],keep:string,choice:Record<string,string>,now=Date.now()){
  const unique=[...new Set(ids)];
  if(unique.length<2||!unique.includes(keep))throw Error('请选择至少两个账号，并指定保留账号');
  const rows=unique.map(id=>{const user=users.find(row=>row.id===id);if(!user)throw Error('账号资料已更新，请重新选择');return user;});
  rows.sort((a,b)=>Number(b.id===keep)-Number(a.id===keep));
  const accounts=rows.map(row=>previewAccount(row,keep,now));
  // The retained account is first. A tie therefore preserves its existing batches.
  const funded=accounts.reduce((best,next)=>next.net>best.net?next:best);
  const blockers:string[]=[],assets:Record<string,number>={},bindings:Record<string,AccountBinding[]>={},chosen:Record<string,string>={},related=new Set<string>();
  const origins=new Set<string>();
  for(const row of rows){
    const account=holdings(row);
    if(row.status!=='正常'||row.kind!=='普通用户'||row.mergedInto)blockers.push(row.id+' 当前无法合并，请核对账号状态');
    Object.entries(account.assets).forEach(([name,value])=>{assets[name]=(assets[name]||0)+value;});
    (account.origins||[row.id]).forEach(id=>origins.add(id));
    for(const binding of account.bindings){
      (bindings[binding.type]||=[]).push(binding);
      if(!chosen[binding.type]||choice[binding.type]===binding.id)chosen[binding.type]=binding.id;
      for(const other of users)if(!unique.includes(other.id)&&other.status==='正常'&&holdings(other).bindings.some(b=>b.group===binding.group))related.add(other.id);
    }
  }
  if(related.size)blockers.push('还有账号共用登录方式，请先加入关联账号 '+[...related].join('、'));
  const keptBindings=Object.values(bindings).flat().filter(binding=>chosen[binding.type]===binding.id);
  if(!keptBindings.length)blockers.push('至少保留一种有效登录方式。');
  const expiries:Record<string,number>={};
  for(const batch of funded.batches){const key=batch.expires||'永久';expiries[key]=(expiries[key]||0)+batch.points;}
  return {keep,ids:unique,accounts,points:funded.net,pointsSource:funded.id,pointBatches:funded.batches,duplicate:accounts.reduce((sum,row)=>sum+row.deducted,0),assets,bindings,chosen,blockers,related:[...related],expiries,
    holdings:{assets,bindings:keptBindings,newcomer:holdings(rows[0]).newcomer,origins:[...origins]},
    signature:JSON.stringify([rows.map(u=>[u.id,u.status,u.kind,u.points,u.sessionVersion,holdings(u)]),accounts,keep,chosen,[...related]])};
}
export type MergePlan=ReturnType<typeof previewMerge>;
