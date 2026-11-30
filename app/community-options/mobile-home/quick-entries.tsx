'use client';
import {readCActivities} from '../c-prototype/retained-activities';
import {checkinRecords,prototypeStore} from '../c-prototype/storage';
import {resolveSlotTarget,type Slot} from '../c-prototype/slots';

const artwork:Record<string,string>={'教程':'tutorial','专题列表':'topics','加入社群':'community'};
function nextAction(state:string){
  const signed=checkinRecords().some(r=>r.date===new Date(Date.now()+8*3600000).toISOString().slice(0,10));
  const actions=readCActivities();
  const newcomer=actions.find(a=>a.code==='newbie_task');
  if(state==='guest'||state==='newbie'||prototypeStore.getItem('cp-auth')!=='1'||newcomer?.status==='进行中'&&!newcomer.locked&&prototypeStore.getItem('cp-newcomer-incomplete')==='1')return {title:'新手任务',desc:'查看入门任务与奖励',target:'activity?item=newbie_task',icon:'gift'};
  if(state==='task-error')return {title:'积分任务',desc:'查看可用积分和任务',target:'points',icon:'star'};
  if(!signed&&!['signed','no-activity'].includes(state))return {title:'每日签到',desc:'领取今天的签到积分',target:'checkin',icon:'calendar-check'};
  const activity=actions.find(a=>!a.locked&&a.status==='进行中'&&a.code!=='newbie_task');
  if(activity&&state!=='no-activity')return {title:activity.name,desc:'继续参加社区活动',target:'activity?item='+activity.code,icon:'gift'};
  return {title:'直接发布',desc:'分享你的新作品',target:'post-edit?state=work',icon:'send-plane'};
}
export function MobileQuickEntries({slots,state,go}:{slots:Slot[];state:string;go:(p:string)=>void}){
  const next=nextAction(state),rows=slots.filter(s=>s.type==='金刚区');
  return <nav className="wq-entries" aria-label="快捷入口">{rows.map(s=>{
    if(s.target==='今日下一步')return <button key={s.id} className="wq-action" onClick={()=>go(next.target)}><span className="wq-act-icon"><img alt="" src={'/home-prototype/icons/'+next.icon+'-line.svg'}/></span><span><strong>{next.title}</strong><small>{next.desc}</small></span><span aria-hidden="true">›</span></button>;
    const art=artwork[s.target],target=resolveSlotTarget(s.target)?.page;
    if(!target)return null;
    return <button key={s.id} className={'wq-tile wq-'+(art||'plain')} onClick={()=>go(target)}>{art?<><img className="wq-bg" alt="" src={'/home-prototype/entries/'+art+'-bg.svg'}/><img className="wq-art" src={'/home-prototype/entries/'+art+'.svg'} alt=""/></>:<img className="wq-art" alt="" src="/home-prototype/icons/arrow-right-s-line.svg"/>}<strong>{s.title}</strong></button>;
  })}</nav>;
}
