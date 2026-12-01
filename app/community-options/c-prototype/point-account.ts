import {readManualActivityGrants} from '../b-prototype/operations-model';
import {currentAccountId,readAccountRecord} from '../active-account';
import {invitePointEvents} from '../invite-rewards';
import {membership} from '../membership/state';
import {readActivitySubmissions} from '../b-prototype/operations-data';
import {growthEnrollment} from './growth-progress';
import {communityDate,communityMidnight,DAY_MS} from '../sign-in';
import {checkinRecords,newcomerAwards,prototypeStore,shopRecords,taskHistory} from './storage';

export type PointEvent={id:string;title:string;at:number;delta:number;target:string;source?:string;expires?:number;batch?:string;status?:string;displayOnly?:boolean};
type Batch={id:string;title:string;expires?:number;points:number};
type AdminCredit={id:string;change:number;kind:string;publicReason?:string;date:string;expires?:string;archived?:boolean};
type Account={createdAt?:number;
  points:number;ledger?:AdminCredit[];
  pointBatches?:{id:string;points:number;expires:string;kind:string}[];
  mergedAt?:string;
};
const localDateTime=(value:string|undefined)=>{
  if(!value)return 0;
  return Date.parse(/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(value)?value.replace(' ','T')+'+08:00':value)||0;
};
function openingDate(now:number,accountId:string){
  if(typeof window==='undefined')return now;
  try {
    const key='white-demo-opening:'+accountId;
    const saved=Number(localStorage.getItem(key));
    if(saved>0)return saved;
    localStorage.setItem(key,String(now));return now;
  }catch{return now;}
}
const expirySort=(a:Batch,b:Batch)=>(a.expires??Infinity)-(b.expires??Infinity);
export function pointAccount(now=Date.now(),id=currentAccountId()){
  const account=readAccountRecord(id) as Account|undefined;
  const events:PointEvent[]=[],member=membership.readAccount(id);
  const at=openingDate(now,id),oldAnchor=at-DAY_MS;
  const mergedAt=localDateTime(account?.mergedAt);
  const opening=account?.ledger?.find(row=>row.kind==='初始演示余额');
  const start=opening?.change??(!account&&id==='U-DEMO-101'?100:account&&!account.ledger?.length?account.points:0);
  if(account?.pointBatches&&mergedAt){
    for(const batch of account.pointBatches)events.push({id:batch.id,title:batch.kind,at:mergedAt,delta:batch.points,expires:localDateTime(batch.expires)||undefined,target:'points?state=expiry'});
  }else if(start){
    events.push({id:'opening',title:'创作体验奖励',at:opening?localDateTime(opening.date):oldAnchor,delta:start,expires:opening?(localDateTime(opening.expires)||at+7*DAY_MS):at+7*DAY_MS,target:'points?state=expiry'});
  }
  for(const entry of account?.ledger||[]){
    const eventAt=localDateTime(entry.date)||now;
    if(!entry.change||entry.kind==='初始演示余额')continue;
    const history=entry.archived||entry.kind==='账号合并'||Boolean(mergedAt&&account?.pointBatches);
    events.push({id:entry.id,title:entry.publicReason||entry.kind,at:eventAt,delta:entry.change,expires:localDateTime(entry.expires)||undefined,target:'points?state=records',displayOnly:history,status:entry.archived?'原账号历史':entry.kind==='账号合并'?'合并记录':undefined});
  }
  for(const row of newcomerAwards(id))events.push({id:row.code,title:row.title,at:row.at,delta:row.points,expires:row.expires,target:row.code.startsWith('growth:')?'activity?item=growth_7day':'activity?item=newbie_task'});
  if(account?.createdAt){const at=account.createdAt;events.push({id:'first-registration',title:'首次创建社区账号',at,delta:200,expires:at+60*DAY_MS,target:'points?state=expiry'});}
  for(const row of checkinRecords(id)){
    const when=row.at||communityMidnight(row.date);
    if(!Number.isFinite(when))continue;
    events.push({id:'checkin-'+row.date,title:'每日签到',at:when,delta:row.points,expires:row.expires||communityMidnight(row.date)+31*DAY_MS,target:'checkin'});
  }
  const paidOrders=member.orders.filter((order:{status:string;pointsStatus:string})=>order.status==='paid'&&order.pointsStatus==='done');
  const observed=paidOrders.reduce((sum:number,order:{points:number})=>sum+order.points,0);
  const remainder=Math.max(0,member.user.permanent-observed);
  if(remainder)events.push({id:'member-opening',title:'会员永久积分',at:oldAnchor,delta:remainder,target:'membership'});
  for(const order of paidOrders)events.push({id:order.id,title:order.planName+'开通积分',at:localDateTime(order.paidAt||order.createdAt),delta:order.points,target:'membership?panel=orders'});
  const rewards=Object.values(member.user.tasks) as {status:string;rewardId:string;awardedAt:string;points:number}[];
  const byReward=new Map(rewards.filter(row=>row.status==='awarded').map(row=>[row.rewardId,row]));
  member.user.limited.forEach((batch:{points:number;expiresAt:string;rewardId?:string},i:number)=>{
    const expiry=localDateTime(batch.expiresAt),reward=batch.rewardId?byReward.get(batch.rewardId):undefined;
    events.push({id:batch.rewardId||'member-limited-'+i,title:reward?'会员活动奖励':'活动限时积分',at:reward?localDateTime(reward.awardedAt):Math.min(oldAnchor,expiry-1),delta:batch.points,expires:expiry,target:'activities'});
  });
  events.push(...invitePointEvents(id));
  for(const step of growthEnrollment(id)?.steps||[]){
    if(step.reward)events.push({id:'growth:'+step.code,title:step.title,at:step.reward.at,delta:step.reward.points,expires:step.reward.expires,target:'activity?item=growth_7day'});
  }
  for(const row of readActivitySubmissions()){
    if(row.accountId!==id||!row.rewardAt||!row.awardPoints)continue;
    const key='submission-reward:'+row.id;
    events.push({id:key,title:'活动投稿奖励',at:row.rewardAt,delta:row.awardPoints,expires:row.expiresAt||row.rewardAt+30*DAY_MS,target:'mine?panel=submissions'});
    if(row.revokedAt&&(row.revokedPoints??row.awardPoints)>0)events.push({id:key+'-reversal',title:'活动投稿奖励追回',at:row.revokedAt,delta:-(row.revokedPoints??row.awardPoints),target:'mine?panel=submissions',batch:key});
  }
  for(const award of readManualActivityGrants()){
    if(award.user!==id)continue;
    const source=[award.activityName,award.name].filter(Boolean).join(' · ');
    const target='mine?panel=submissions'+(award.submission?'&submission='+encodeURIComponent(String(award.submission)):'');
    const title=award.rewardType==='featured'?'活动精选奖励':award.rewardType==='homepage'?'活动首页推荐奖励':'活动投稿奖励';
    events.push({id:award.id,title,source,at:Number(award.grantedAt),delta:Number(award.points),expires:Number(award.expiresAt),target});
    if(award.revokedAt&&Number(award.revokedPoints)>0)events.push({id:award.id+'-reversal',title:'活动奖励追回',at:Number(award.revokedAt),delta:-Number(award.revokedPoints),batch:award.id,target:'mine?panel=submissions'});
  }
  for(const row of shopRecords(id).filter(item=>item.status==='success'||item.status==='pending')){
    events.push({id:row.id,title:row.name+'兑换',at:localDateTime(row.createdAt)||now,delta:-row.price,target:'shop-records',status:row.status==='pending'?'费用占用中':'已完成'});
  }
  if(id===currentAccountId()&&prototypeStore.getItem('cp-redeemed')==='1')events.push({id:'exchange',title:'AI 体验权益兑换',at,delta:-50,target:'shop-records',status:'已完成'});
  let unknownOccupied=false,occupied=0;
  for(const [index,row] of taskHistory(id).entries()){
    if(!row.item?.startsWith('light-')||row.id?.startsWith('sample-light-'))continue;
    const released=['cancelled','unaccepted','failed'].includes(row.status);
    const settled=['completed','success','partial'].includes(row.status);
    const cost=row.status==='partial'?(row.settledPoints??row.points):row.points;
    if(!released&&!settled){if(cost===undefined)unknownOccupied=true;else occupied+=cost;}
    events.push({id:row.id||'task-'+index,title:({'light-image':'图片生成','light-text':'剧本创作','light-video':'视频生成'} as Record<string,string>)[row.item]||'AI 生成',at:row.createdAt||oldAnchor,delta:released?0:-(cost??0),status:released?'费用已释放':settled?'费用已结算':'费用占用中',target:'create?task='+encodeURIComponent(row.id||'')});
  }
  const batches:Batch[]=[];
  const unique=new Map<string,PointEvent>();
  for(const event of events.filter(item=>item.at<=now).sort((a,b)=>a.at-b.at||b.delta-a.delta)){
    if(unique.has(event.id))continue;
    if(event.displayOnly){unique.set(event.id,event);continue;}
    if(event.delta>0){
      batches.push({id:event.id,title:event.title,expires:event.expires,points:event.delta});
    }else if(event.delta<0){
      let charge=-event.delta;
      for(const batch of batches.filter(item=>item.points>0&&(item.expires===undefined||item.expires>event.at)&&(!event.batch||item.id===event.batch)).sort(expirySort)){
        const taken=Math.min(charge,batch.points);
        batch.points-=taken;charge-=taken;if(!charge)break;
      }
      if(event.batch)event.delta+=charge;
    }
    unique.set(event.id,event);
  }
  for(const batch of batches){
    if(batch.points>0&&batch.expires!==undefined&&batch.expires<=now)unique.set(batch.id+'-expired',{id:batch.id+'-expired',title:batch.title+'到期',at:batch.expires,delta:-batch.points,target:'points?state=expiry',status:'已到期'});
  }
  const remaining=batches.filter(batch=>batch.points>0&&(batch.expires===undefined||batch.expires>now)).sort(expirySort);
  const limited=remaining.filter(batch=>batch.expires!==undefined).reduce((sum,batch)=>sum+batch.points,0);
  const permanent=remaining.filter(batch=>batch.expires===undefined).reduce((sum,batch)=>sum+batch.points,0);
  const income=[...unique.values()].filter(event=>event.delta>0&&event.id!=='opening');
  const today=communityDate(now),weekStart=communityDate(now-6*DAY_MS);
  return {balance:permanent+limited,permanent,limited,remaining,occupied:unknownOccupied?null:occupied,pendingReward:rewards.filter(row=>row.status==='pending').reduce((sum,row)=>sum+row.points,0),events:[...unique.values()].sort((a,b)=>b.at-a.at),todayEarned:income.filter(row=>communityDate(row.at)===today).reduce((sum,row)=>sum+row.delta,0),weekEarned:income.filter(row=>communityDate(row.at)>=weekStart).reduce((sum,row)=>sum+row.delta,0)};
}

export function availableOriginalPoints(accountId:string,batchId:string){
  const account=pointAccount(Date.now(),accountId);
  return Math.min(account.balance,account.remaining.find(row=>row.id===batchId)?.points||0);
}
