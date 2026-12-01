'use client';
import {useEffect,useState} from 'react';
import {samplePosts} from './content-data';
import {taskHistory,prototypeStore as store} from './storage';
import {readB} from '../b-prototype/store';
import {readCActivities} from './retained-activities';
import {workAuthors} from './reading';

const prototype='/community-options/c-prototype';
function destination(target:string,device:string){
  const [page,query]=target.split('?'),q=new URLSearchParams(query);
  q.set('page',page);q.set('device',device);return prototype+'?'+q;
}
export function LegacyEntry({publish=false}:{publish?:boolean}){
  const [error,setError]=useState(''),[retry,setRetry]=useState(0);
  useEffect(()=>{
    const q=new URLSearchParams(location.search),device=q.get('device')||(q.get('preview')==='mobile'?'mobile':'')||(matchMedia('(min-width: 800px)').matches?'pc':'mobile');
    const go=(target:string)=>location.replace(destination(target,device));
    if(!publish){
      const work=q.get('work_no'),post=q.get('post_no'),kind=work?'work':'post',id=work||post;
      if(!id){go('home');return;}
      const record=readB().records.find(r=>r.kind===kind&&r.id===id);
      const sample=kind==='work'?Object.hasOwn(workAuthors,id):id==='restore'||samplePosts.some(p=>p.id===id);
      const target=kind+'?'+(record?'id=':'item=')+encodeURIComponent(id);
      if((record&&record.publicStatus!=='公开')||(!record&&!sample)){setError('这条内容暂不可查看');return;}
      go(target+'&shared=1'+(q.get('return_to')==='community'?'&return_to=community':''));return;
    }
    const parts=location.pathname.split('/').filter(Boolean),generation=parts[0]==='works'?parts[2]:q.get('generation_no');
    const rawActivity=q.get('activity_code');
    const aliases:Record<string,string>={prompt:'prompt_co_creation',image:'ai_image_challenge',new_user:'newbie_task',seven_day:'growth_7day'};
    const act=rawActivity?(aliases[rawActivity]||rawActivity):null;
    if(q.get('review_error')==='1'&&retry===0){setError('活动规则暂时未能读取，请重试。');return;}
    setError('');
    if(device==='pc'){
      go(generation?'mine?panel=records':act?'activity?item='+encodeURIComponent(act):'home');return;
    }
    const task=generation?taskHistory().find(t=>t.id===generation):null;
    if(generation&&(!task||!['completed','success','partial'].includes(task.status))){setError('这次生成暂无可发布的成果');return;}
    const eventCode=task?.activityCode||act,event=eventCode?readCActivities().find(e=>e.code===eventCode):null;
    if(eventCode&&(!event||event.locked||event.status!=='进行中')){setError('这场活动暂时不能投稿');return;}
    for(const key of ['cp-open-draft','cp-pending-edit','cp-source','cp-result','cp-activity','cp-activity-code','cp-activity-name','cp-activity-task','cp-circle'])store.removeItem(key);
    store.setItem('cp-post-kind','work');
    if(task){const kind=task.item?.replace('light-','')||'image';store.setItem('cp-source','light-result');store.setItem('cp-task',JSON.stringify(task));store.setItem('cp-result',JSON.stringify({kind,prompt:task.input,model:task.model,title:'我的创作',image:'/home-prototype/sea.png',video:kind==='video'?'/home-prototype/sea-sample.mp4':undefined,text:kind==='text'?task.input:undefined,taskId:task.id}));}
    if(event){store.setItem('cp-activity','1');store.setItem('cp-activity-code',event.code);store.setItem('cp-activity-name',event.name);}
    go('post-edit?entry='+encodeURIComponent(generation||act||'direct'));
  },[publish,retry]);
  return <main className="cw-legacy-entry">{error?<><h1>{error}</h1>{publish&&<button onClick={()=>setRetry(n=>n+1)}>重新读取活动规则</button>}<a href={prototype+'?page='+(publish?'mine&panel=records':'home')}>{publish?'查看我的记录':'返回首页'}</a></>:<p role="status">正在打开…</p>}</main>;
}
