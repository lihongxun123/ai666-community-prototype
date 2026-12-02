'use client';
import {useEffect,useRef,useState} from 'react';
import {Alert,Button,Empty,Spin,Tag,Tabs} from 'antd';
import {CommunityAnalytics} from './community-analytics';
const pages=['analytics-overview','analytics-growth','analytics-users','analytics-creation','analytics-content','analytics-activity','analytics-quality','analytics-metrics'];
function V02Analytics({page,state,go}:{page:string;state:string;go:(page:string)=>void}){
 const ref=useRef<HTMLIFrameElement>(null);
 const [status,setStatus]=useState<'loading'|'ready'|'failed'>('loading');
 const [attempt,setAttempt]=useState(0);
 const [search]=useState(()=>{if(typeof window==='undefined')return '';const q=new URLSearchParams(window.location.search);['page','state','embed','detailOnly'].forEach(k=>q.delete(k));return q.toString();});
 useEffect(()=>{
  if(status!=='loading')return;
  const timer=window.setTimeout(()=>setStatus('failed'),12000);
  return ()=>window.clearTimeout(timer);
 },[status,attempt]);
 useEffect(()=>{const listener=(e:MessageEvent)=>{if(e.origin===location.origin&&e.source===ref.current?.contentWindow&&e.data?.type==='analytics-navigate'&&pages.includes(e.data.page)){go(e.data.page+(e.data.search||''));return;}if(e.origin===location.origin&&e.source===ref.current?.contentWindow&&e.data?.type==='analytics-state'&&e.data.page===page){const q=new URLSearchParams(e.data.search);q.set('page',page);const current=new URLSearchParams(location.search);for(const key of ['embed','detailOnly'])if(current.has(key))q.set(key,current.get(key)!);history.replaceState(null,'','?'+q);return;}if(e.origin===location.origin&&e.source===ref.current?.contentWindow&&e.data?.type==='analytics-business'&&typeof e.data.page==='string'&&['works','reviews','posts','aigc-generations','users','user-register-sources','op-points','op-events','op-shop','op-taxonomy'].includes(e.data.page))go(e.data.page);};window.addEventListener('message',listener);return()=>window.removeEventListener('message',listener);},[go,page]);
 if(state==='empty')return <Empty description="暂无统计数据"/>;
 if(state==='error'||state==='load-failed')return <Alert type="error" title="统计数据加载失败" action={<button onClick={()=>go(page)}>重试</button>}/>;
 return <>
  <div className="bp-analytics-source"><Tag>演示数据</Tag><span>日期以已应用的筛选为准</span></div>
  <div className="bp-analytics-frame">
   {status==='loading'&&<div className="bp-analytics-placeholder" role="status"><Spin size="small"/><span>正在加载统计</span></div>}
   {status==='failed'&&<Alert type="error" title="统计数据加载失败" action={<Button onClick={()=>{setStatus('loading');setAttempt(value=>value+1);}}>重试</Button>}/>}
   <iframe key={attempt} ref={ref} title="数据分析" className={status==='ready'?'':'bp-analytics-frame-pending'} src={'/analytics-baseline/'+page+'.html'+(search?'?'+search:'')} onLoad={()=>{
    const frame=ref.current;
    const url=frame?.contentWindow?.location;
    if(!url||url.pathname==='blank')return;
    const target=url.pathname.split('/').pop()?.replace('.html','');
    if(target&&pages.includes(target)&&target!==page){go(target+(url.search||''));return;}
    setStatus(frame?.contentDocument?.querySelector('.view[data-view]')?'ready':'failed');
   }} onError={()=>setStatus('failed')}/>
  </div>
 </>;
}

export function AnalyticsBaseline(props:{page:string;state:string;go:(page:string)=>void}){
 const mode=props.page==='analytics-content'?'content':props.page==='analytics-activity'?'activity':props.page==='analytics-metrics'?'metrics':null;
 if(!mode||props.state==='empty'||props.state==='error'||props.state==='load-failed')return <V02Analytics {...props}/>;
 return <Tabs items={[{key:'existing',label:mode==='content'?'内容分析':mode==='activity'?'活动分析':'原有指标',children:<V02Analytics {...props}/>},{key:'community',label:mode==='content'?'社区内容':mode==='activity'?'社区任务':'社区指标',children:<CommunityAnalytics mode={mode}/>}]} />;
}
