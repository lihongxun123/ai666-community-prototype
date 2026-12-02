import {currentAccountId,isAccountSessionActive} from './active-account';

export const DAY_MS=86400000;
const shanghai=8*3600000;
export function communityDate(at=Date.now()){return new Date(at+shanghai).toISOString().slice(0,10);}
export function communityMidnight(date=communityDate()){return Date.parse(date+'T00:00:00+08:00');}
export function communityWeekday(at=Date.now()){return (new Date(at+shanghai).getUTCDay()+6)%7+1;}
export type DailyPlan={rewards:{day_index:number;points:number}[];streaks:{streak_days:number;points:number}[]};
const defaultPlan:DailyPlan={rewards:Array.from({length:7},(_,i)=>({day_index:i+1,points:20})),streaks:[{streak_days:3,points:20},{streak_days:5,points:30},{streak_days:7,points:50}]};
export type SignRecord={accountId:string;date:string;points:number;at:number;expires:number;streak:number;week:string;base:number;bonus:number};
type ScheduledPlan=DailyPlan&{effective:string};
const baseKey='white-sign-in-v1';
function key(field:string){
  const q=new URLSearchParams(location.search);
  return (q.get('embed')==='1'?baseKey+':'+(q.get('reviewScope')||q.get('page')+':'+q.get('state')):baseKey)+':'+field;
}
function read<T>(field:string,fallback:T):T{
  if(typeof window==='undefined')return fallback;
  try{return JSON.parse(localStorage.getItem(key(field))||'null')??fallback;}catch{return fallback;}
}
function write(field:string,value:unknown){
  localStorage.setItem(key(field),JSON.stringify(value));
  window.dispatchEvent(new Event('white-checkins'));
  window.dispatchEvent(new Event('cp-task-change'));
}
export function editableSignPlan(){
  const plans=read<ScheduledPlan[]>('plans',[]);
  return plans.at(-1)||{...defaultPlan,effective:''};
}
export function signPlanAt(date:string){
  return read<ScheduledPlan[]>('plans',[]).filter(plan=>plan.effective<=date).at(-1)||defaultPlan;
}
export function publishSignPlan(plan:DailyPlan,now=Date.now()){
  const effective=communityDate(now+DAY_MS);
  const latest=read<ScheduledPlan[]>('plans',[]).filter(item=>item.effective<effective);
  write('plans',[...latest,{...plan,effective}]);
  return effective;
}
export const allSignIns=()=>read<SignRecord[]>('records',[]);
export function signCalendar(account=currentAccountId(),now=Date.now(),records:{date:string;points:number}[]=allSignIns().filter(row=>row.accountId===account)){
  const today=communityDate(now),day=communityWeekday(now),week=communityDate(communityMidnight(today)-(day-1)*DAY_MS);
  const rows=Array.from({length:7},(_,i)=>{
    const date=communityDate(communityMidnight(week)+i*DAY_MS),plan=signPlanAt(date);
    return {date,planned:plan.rewards.find(r=>r.day_index===i+1)?.points||0,entry:records.find(r=>r.date===date)};
  });
  const current=rows[day-1],plan=signPlanAt(today);
  let prior=0;
  for(let i=day-2;i>=0&&rows[i].entry;i--)prior++;
  const streak=current.entry?prior+1:prior;
  const bonus=plan.streaks.find(row=>row.streak_days===prior+1)?.points||0;
  return {today,day,week,rows,current,streak,plan,bonus};
}
export function completeSignIn(addMultiplier:(base:number)=>number,account=currentAccountId(),now=Date.now()){
  if(new URLSearchParams(location.search).get('embed')!=='1'&&!isAccountSessionActive())throw new Error('请先登录再签到');
  const data=allSignIns(),calendar=signCalendar(account,now,data.filter(row=>row.accountId===account));
  if(calendar.current.entry)return calendar.current.entry;
  const base=calendar.current.planned,bonus=calendar.bonus;
  const entry={accountId:account,date:calendar.today,at:now,expires:communityMidnight(calendar.today)+31*DAY_MS,week:calendar.week,streak:calendar.streak+1,base,bonus,points:addMultiplier(base+bonus)};
  write('records',[entry,...data]);
  return entry;
}
