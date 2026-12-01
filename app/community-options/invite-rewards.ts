import {currentAccountId,readAccountRecord} from './active-account';
import {readPublishedEventConfigs} from './b-prototype/retained-event-config';

export const inviteCodes=['register','interact','publish'] as const;
export type InviteStage=typeof inviteCodes[number];
export const inviteLimits={perStage:50,monthly:10000};
export const inviteStages=[
  {id:'register',title:'完成注册',points:50,description:'好友成功建立邀请关系。'},
  {id:'interact',title:'首次互动',points:50,description:'好友首次有效点赞、评论或收藏作品或闪念。'},
  {id:'publish',title:'首次发布',points:100,description:'好友首次发布通过审核的 AI 图片、视频或文本作品。'},
] as const;
type Stage={stage:InviteStage;points:number;at:number;status:'paid'|'capped'|'reversed';workId?:string;reversedAt?:number;reversedPoints?:number};
export type InviteRelation={inviter:string;friend:string;since:number;stages:Stage[]};
const key='white-review-invite-relations';
export const inviteDay=(at=Date.now())=>new Date(at+8*3600000).toISOString().slice(0,10);
function inviteStorageKey(){
  const q=new URLSearchParams(location.search);
  return q.get('embed')==='1'?key+':'+(q.get('reviewScope')||q.get('page')+':'+q.get('state')):key;
}
export function inviteCodeFor(account=currentAccountId()){return /^[A-Z0-9-]+$/.test(account)?'PICK-'+account:'';}
export function readInviteRelations():InviteRelation[]{
  if(typeof window==='undefined')return [];
  try{const rows=JSON.parse(localStorage.getItem(inviteStorageKey())||'[]');return Array.isArray(rows)?rows:[];}catch{return [];}
}
function writeRelations(rows:InviteRelation[]){
  localStorage.setItem(inviteStorageKey(),JSON.stringify(rows));
  window.dispatchEvent(new Event('white-invite-rewards'));
  window.dispatchEvent(new Event('cp-task-change'));
}
export function inviteQuota(inviter:string,relations=readInviteRelations(),at=Date.now()){
  const month=inviteDay(at).slice(0,7), counts={register:0,interact:0,publish:0};
  let points=0;
  for(const relation of relations.filter(row=>row.inviter===inviter)){
    for(const stage of relation.stages){
      if(inviteDay(stage.at).slice(0,7)!==month||stage.status!=='paid')continue;
      counts[stage.stage]++;
      points+=stage.points;
    }
  }
  return {counts,points};
}
function rewardStage(relations:InviteRelation[],relation:InviteRelation,stage:InviteStage,workId?:string){
  if(relation.stages.some(row=>row.stage===stage))return false;
  const config=readPublishedEventConfigs().find(row=>row.code==='invite_reward'&&row.status==='进行中');
  if(!config)return false;
  const amount=inviteStages.find(row=>row.id===stage)!.points;
  const at=Date.now(),quota=inviteQuota(relation.inviter,relations,at);
  const capped=quota.counts[stage]>=inviteLimits.perStage||quota.points+amount>inviteLimits.monthly;
  relation.stages.push({stage,at,points:capped?0:amount,status:capped?'capped':'paid',workId});
  return true;
}
export function readDemoInviter(){
  const relation=readInviteRelations().find(row=>row.friend===currentAccountId());
  return relation?inviteCodeFor(relation.inviter):'';
}
export function bindDemoInviter(input:string){
  const code=input.trim().toUpperCase(),friend=currentAccountId();
  if(!code)return {ok:false,message:'请输入邀请码。'};
  const inviter=code.match(/^PICK-(U-DEMO-\d+)$/)?.[1];
  if(inviter===friend)return {ok:false,message:'不能绑定自己的邀请码。'};
  const owner=inviter?readAccountRecord(inviter):undefined;
  if(!inviter||!owner||owner.status!=='正常'||owner.kind!=='普通用户'||owner.mergedInto)return {ok:false,message:'邀请码无效，请核对后重试。'};
  const rows=readInviteRelations();
  if(rows.some(row=>row.friend===friend))return {ok:false,message:'已绑定邀请人，不能重复绑定或更换。'};
  try{
    const relation={inviter,friend,since:Date.now(),stages:[]} satisfies InviteRelation;
    rows.push(relation);
    rewardStage(rows,relation,'register');
    writeRelations(rows);
    return {ok:true,message:'邀请人已绑定。'};
  }catch{return {ok:false,message:'绑定结果未保存，请稍后重试。'};}
}
export function recordInviteStage(friend:string,stage:'interact'|'publish',workId?:string){
  const rows=readInviteRelations(),relation=rows.find(row=>row.friend===friend);
  if(relation&&rewardStage(rows,relation,stage,workId))writeRelations(rows);
}
export function invitedPublicationAward(workId:string){
  for(const relation of readInviteRelations()){
    const stage=relation.stages.find(row=>row.stage==='publish'&&row.workId===workId&&row.status==='paid');
    if(stage)return {id:'invite-'+relation.friend+'-publish',accountId:relation.inviter,points:stage.points};
  }
  return undefined;
}
export function reverseInvitePublication(workId:string,amount?:number){
  const rows=readInviteRelations();
  const stage=rows.flatMap(row=>row.stages).find(row=>row.stage==='publish'&&row.workId===workId&&row.status==='paid');
  if(!stage)return;
  stage.status='reversed';stage.reversedAt=Date.now();stage.reversedPoints=amount===undefined?undefined:Math.max(0,Math.min(stage.points,Math.floor(amount)));writeRelations(rows);
}
export function invitePointEvents(account:string){
  return readInviteRelations().filter(row=>row.inviter===account).flatMap(row=>row.stages.flatMap(event=>{
    if(event.status==='capped')return [];
    const id='invite-'+row.friend+'-'+event.stage,title='邀请好友 · '+inviteStages.find(stage=>stage.id===event.stage)!.title;
    const grant={id,title,at:event.at,delta:event.points,expires:event.at+30*86400000,target:'invite?state=records'};
    return event.status==='reversed'&&event.reversedAt&&(event.reversedPoints??event.points)>0?[grant,{id:id+'-reversal',title:'邀请发布奖励追回',at:event.reversedAt,delta:-(event.reversedPoints??event.points),target:'invite?state=records',batch:id}]:[grant];
  }));
}
