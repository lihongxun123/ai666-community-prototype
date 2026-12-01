import {currentAccountId} from '../active-account';
import {readPublishedEventConfigs,type EventTask} from '../b-prototype/retained-event-config';
import {membership} from '../membership/state';
import {communityDate,communityMidnight,DAY_MS} from '../sign-in';

type Step={code:string;title:string;subjects:string[];reward?:{points:number;at:number;expires:number}};
type Enrollment={startedAt:number;steps:Step[];tasks?:EventTask[]};
const key='white-growth-v1';
function storageKey(){
  const q=new URLSearchParams(location.search);
  return q.get('embed')==='1'?key+':'+(q.get('reviewScope')||q.get('page')+':'+q.get('state')):key;
}
function enrollments():Record<string,Enrollment>{
  if(typeof window==='undefined')return {};
  try{return JSON.parse(localStorage.getItem(storageKey())||'{}');}catch{return {};}
}
function save(data:Record<string,Enrollment>){
  localStorage.setItem(storageKey(),JSON.stringify(data));
  window.dispatchEvent(new Event('cp-task-change'));
}
export function growthEnrollment(account=currentAccountId()){return enrollments()[account];}
export function growthDay(start:number,now=Date.now()){
  return start?Math.floor((communityMidnight(communityDate(now))-communityMidnight(communityDate(start)))/DAY_MS)+1:0;
}
export function beginGrowth(start=Date.now(),account=currentAccountId()){
  const data=enrollments();
  if(data[account])return data[account];
  const config=readPublishedEventConfigs().find(item=>item.code==='growth_7day');
  const row={startedAt:start,steps:[],tasks:config?.tasks} satisfies Enrollment;
  data[account]=row;save(data);return row;
}
export function advanceGrowth(event:string,subject:string,account=currentAccountId()){
  if(!subject)return;
  const data=enrollments(),row=data[account];
  if(!row)return;
  const now=Date.now(),day=growthDay(row.startedAt,now);
  if(day<1||day>7)return;
  const config=readPublishedEventConfigs().find(item=>item.code==='growth_7day'&&item.status==='进行中');
  if(!config)return;
  const task=(row.tasks||config.tasks).find(item=>(item.day_index||item.unlock_day)===day&&item.event_type===event);
  if(!task)return;
  let step=row.steps.find(item=>item.code===task.task_code);
  if(!step){step={code:task.task_code,title:task.name,subjects:[]};row.steps.push(step);}
  if(step.reward||step.subjects.includes(subject))return;
  step.subjects.push(subject);
  if(step.subjects.length>=task.target_count){
    const tier=membership.publicIdentity(account)?.tier||null;
    step.reward={points:membership.reward(task.reward_points,'task',tier),at:now,expires:now+task.expire_days*DAY_MS};
  }
  save(data);
}
