'use client';
import {useEffect,useRef,useState} from 'react';
import {QRCode} from 'antd';
import {readTemplates} from '../b-prototype/retained-operations-management';
import models from './model-directory.json';
import {prototypeStore} from './storage';
import './discovery.css';

type Props={page:string;state:string;go:(p:string)=>void};
const types=[['all','全部'],['text','文本'],['image','图片'],['audio','音频'],['video','视频']];
const typeIcons:Record<string,string>={text:'chat-3',image:'image',video:'video',audio:'volume-up'};
function ModelPrice({value}:{value:string}){
 const quotes=value.split('\n').map(line=>line.trim()).filter(Boolean);
 return <footer aria-label="样例报价"><dl>{quotes.map(line=>{
   const fields=line.match(/^(?:(Input|Completion) )?Price (\$[\d.]+) \/ (.+)$/i);
   if(!fields)return <div key={line}><dt>样例报价</dt><dd>{line}</dd></div>;
   const label=fields[1]?.toLowerCase()==='input'?'输入':fields[1]?'输出':'样例报价';
   const unit=({'1M Tokens':'百万 Token',call:'次',sec:'秒'} as Record<string,string>)[fields[3]]||fields[3];
   return <div key={line}><dt>{label}</dt><dd>{fields[2]} <span>/ {unit}</span></dd></div>;
 })}{!quotes.length&&<div><dt>价格</dt><dd>查看服务详情</dd></div>}</dl></footer>;
}
function ModelDirectory({state}:Pick<Props,'state'>){
  const q=new URLSearchParams(typeof location==='undefined'?'':location.search);
  const [type,setType]=useState(q.get('category')||'all'),[query,setQuery]=useState(q.get('q')||''),[failure,setFailure]=useState(state==='error');
  const rows=models.filter(m=>(type==='all'||m.type===type)&&[m.id,m.vendor,m.description,...m.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="cw-discovery"><div className="cw-directory-tools"><nav aria-label="模型类型">{types.map(([id,label])=><button aria-pressed={type===id} key={id} onClick={()=>setType(id)}>{label}</button>)}</nav><label><img aria-hidden="true" alt="" src="/home-prototype/icons/search-line.svg"/><input aria-label="搜索模型" value={query} placeholder="模型、供应商或用途" onChange={e=>setQuery(e.target.value)}/></label></div>
    {failure?<div className="cw-empty"><strong>模型列表加载失败</strong><button onClick={()=>setFailure(false)}>重新加载</button></div>:rows.length&&state!=='empty'?<div className="cw-model-grid">{rows.map(m=><article key={m.id} className={'cw-model-card cw-'+m.type}><header><span className="cw-provider"><i aria-hidden="true"><img alt="" src={'/home-prototype/icons/'+typeIcons[m.type]+'-line.svg'}/></i>{m.vendor}</span><small>{types.find(t=>t[0]===m.type)?.[1]}</small></header><h2><a href={m.url} target="_blank" rel="noopener noreferrer">{m.id} <span aria-hidden="true">↗</span></a></h2>{m.description&&<p>{m.description}</p>}<div className="cw-model-tags">{m.tags.map(t=><span key={t}>{t}</span>)}</div><ModelPrice value={m.price}/></article>)}</div>:<div className="cw-empty"><strong>没有找到匹配的模型</strong><p>可以换个关键词，或查看全部类型。</p><button onClick={()=>{setType('all');setQuery('');}}>清空筛选</button></div>}
  </section>;
}
function Templates({go,state}:Pick<Props,'go'|'state'>){
  const [all,setAll]=useState(readTemplates),[query,setQuery]=useState(''),[type,setType]=useState('全部');
  useEffect(()=>{const refresh=()=>setAll(readTemplates());window.addEventListener('ai666-work-admin-change',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('ai666-work-admin-change',refresh);window.removeEventListener('storage',refresh);};},[]);
  const rows=all.filter(w=>w.status==='已公开'&&(type==='全部'||type==='热门'&&w.hotTemplate||type===w.mediaType)&&[w.title,w.prompt,w.model].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>Number(b.hotTemplate)-Number(a.hotTemplate)||a.templateSortOrder-b.templateSortOrder);
  return <section className="cw-discovery"><div className="cw-directory-tools"><nav aria-label="模板类型">{['全部','热门','图片','视频','文本','漫剧'].map(t=><button key={t} aria-pressed={type===t} onClick={()=>setType(t)}>{t}</button>)}</nav><label><input aria-label="查找官方模板" placeholder="查找模板或提示词" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
    <div className="cw-template-grid">{state!=='empty'&&rows.map(w=><article className="cw-template" key={w.id}>{w.images[0]&&<img src={w.images[0]} alt={w.title}/>}<div><small>{w.mediaType} · {w.model||w.templateModel}</small><h2>{w.title}</h2><p>{w.summary||w.prompt}</p><button onClick={()=>{prototypeStore.setItem('cp-light-create-draft',JSON.stringify({type:w.mediaType==='视频'?'video':w.mediaType==='文本'?'text':'image',model:w.templateModel,templateModel:w.templateModel,prompt:w.prompt,ratio:w.generation?.ratio||'1:1',references:w.images.slice(0,1).map(url=>({url,name:w.title}))}));go('create');}}>使用模板</button></div></article>)}</div>
    {(!rows.length||state==='empty')&&<p className="cw-empty">暂无符合条件的公开模板</p>}
  </section>;
}
function Contact(){
  const [channel,setChannel]=useState('community'),host=useRef<HTMLDivElement>(null);
  const business=channel==='business';
  return <section className="cw-contact"><div className="cw-directory-tools"><nav aria-label="联系渠道">{[['community','加入社群'],['business','联系小助手']].map(([id,t])=><button key={id} aria-pressed={channel===id} onClick={()=>setChannel(id)}>{t}</button>)}</nav></div>
    <div className="cw-contact-card"><div><img src="/home-prototype/brand-logo.svg" alt="多元拾光"/><h2>{business?'联系小助手':'加入创作者社群'}</h2><p>{business?'使用咨询与反馈':'和社区创作者一起交流作品与技巧。'}</p></div><div ref={host}><QRCode value={'DEMO-AI666-CONTACT-'+channel} size={156} type="canvas"/><small>演示二维码</small></div><button onClick={()=>{const el=host.current?.querySelector('canvas');if(!el)return;const a=document.createElement('a');a.download=(business?'小助手':'社群')+'-演示二维码.png';a.href=el.toDataURL();a.click();}}>保存二维码</button></div>
  </section>;
}
export function DiscoveryPage(props:Props){return props.page==='model-plaza'?<ModelDirectory state={props.state}/>:props.page==='official-templates'?<Templates {...props}/>:<Contact/>;}
