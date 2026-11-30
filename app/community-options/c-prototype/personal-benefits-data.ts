import {inviteLimits,inviteStages} from '../invite-rewards';
import {communityDate} from '../sign-in';
import {pointAccount} from './point-account';
export {bindDemoInviter,readDemoInviter} from '../invite-rewards';

export const invitationRules={
  introduction:'好友完成阶段并通过校验后，积分发到邀请人的积分账户。',
  stages:inviteStages,
  limits:[
    {title:'每阶段月度人数',value:inviteLimits.perStage,unit:'位',description:'注册、互动、发布分别计算，按北京时间自然月重置。'},
    {title:'每月积分上限',value:inviteLimits.monthly,unit:'积分',description:'三项奖励共用月额度。'},
  ],
  conditions:[
    {title:'唯一绑定',description:'新旧未绑定账号都可补绑。每位好友每阶段只奖励一次。'},
    {title:'内容审核',description:'作品通过审核才发发布奖励，后续失效仅追回该作品仍可用的原奖励。'},
    {title:'异常账号',description:'异常行为暂停发放，交由运营复核。'},
  ],
};

export function personalPointsSample(now=Date.now()){
  const account=pointAccount(now);
  return {...account,rows:account.events.map(event=>({
    id:event.id,title:event.title,date:communityDate(event.at),points:event.delta,
    status:event.status||(event.delta>=0?'已到账':'已扣除'),source:event.source,target:event.target,
  })),expiries:account.remaining.flatMap(batch=>batch.expires?[{
    id:batch.id,title:batch.title,points:batch.points,expiresAt:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(batch.expires),
  }]:[])};
}
export const pointChange=(points:number|null)=>points===null?'待确认':points>0?'+'+points:points<0?'−'+Math.abs(points):'0';
