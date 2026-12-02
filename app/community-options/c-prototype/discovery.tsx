'use client';
import {useEffect,useRef,useState} from 'react';
import {QRCode} from 'antd';
import {readTemplates} from '../b-prototype/retained-operations-management';
import {MODEL_PRICE_DIRECTORY} from '../model-service';
import {readPublishedSlots,subscribeSlots} from './slots';
import models from './model-directory.json';
import {prototypeStore} from './storage';
import {useGenerationModels} from './generation-model';
import './discovery.css';
import './template-library.css';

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
function ModelDirectory({state,go}:Props){
  const q=new URLSearchParams(typeof location==='undefined'?'':location.search);
  const [type,setType]=useState(q.get('category')||'all'),[query,setQuery]=useState(q.get('q')||''),[failure,setFailure]=useState(state==='error');
  const [,refreshSlots]=useState(0);
  useEffect(()=>subscribeSlots(()=>refreshSlots(n=>n+1)),[]);
  const slot=readPublishedSlots(q.get('device')==='pc'?'pc':'mobile').find(row=>row.type==='模型广场 Banner');
  const selected=models.find(model=>model.id===(q.get('model')||q.get('model_name')));
  const count=(id:string)=>id==='all'?models.length:models.filter(model=>model.type===id).length;
  const bannerLink=slot?.jump_url?.startsWith('https://')?slot.jump_url:MODEL_PRICE_DIRECTORY;
  const rows=models.filter(m=>(type==='all'||m.type===type)&&[m.id,m.vendor,m.description,...m.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="cw-discovery">{slot&&<a className="cw-model-banner" href={bannerLink} target="_blank" rel="noopener noreferrer">{slot.cover&&<img src={slot.cover==='banner'?'/home-prototype/banner.png':slot.cover} alt=""/>}<span><strong>{slot.title}</strong><small>在外部模型服务中查看能力与价格</small></span><span aria-hidden="true">↗</span></a>}{selected&&<aside className="cw-model-direct"><div><strong>{selected.id}</strong><p>在外部查看这个模型。在社区可使用站内提供的模型创作。</p></div><div className="cw-model-direct-actions"><a href={selected.url} target="_blank" rel="noopener noreferrer">查看外部模型 ↗</a><button type="button" onClick={()=>go('create')}>打开创作工作台</button></div></aside>}<div className="cw-directory-tools"><nav aria-label="模型类型">{types.map(([id,label])=><button aria-pressed={type===id} key={id} disabled={count(id)===0&&type!==id} onClick={()=>setType(id)}>{label} <small>{count(id)}</small></button>)}</nav><label><img aria-hidden="true" alt="" src="/home-prototype/icons/search-line.svg"/><input aria-label="搜索模型" value={query} placeholder="模型、供应商或用途" onChange={e=>setQuery(e.target.value)}/></label></div>
    {failure?<div className="cw-empty"><strong>模型列表加载失败</strong><button onClick={()=>setFailure(false)}>重新加载</button></div>:rows.length&&state!=='empty'?<div className="cw-model-grid">{rows.map(m=><article key={m.id} className={'cw-model-card cw-'+m.type}><header><span className="cw-provider"><i aria-hidden="true"><img alt="" src={'/home-prototype/icons/'+typeIcons[m.type]+'-line.svg'}/></i>{m.vendor}</span><small>{types.find(t=>t[0]===m.type)?.[1]}</small></header><h2><a href={m.url} target="_blank" rel="noopener noreferrer">{m.id} <span aria-hidden="true">↗</span><span className="sr-only">（在外部模型服务查看）</span></a></h2>{m.description&&<p>{m.description}</p>}<div className="cw-model-tags">{m.tags.map(t=><span key={t}>{t}</span>)}</div><ModelPrice value={m.price}/></article>)}</div>:<div className="cw-empty"><strong>没有找到匹配的模型</strong><p>可以换个关键词，或查看全部类型。</p><button onClick={()=>{setType('all');setQuery('');}}>清空筛选</button></div>}
  </section>;
}
function Templates({go,state}:Pick<Props,'go'|'state'>){
  const saved=()=>{try{return JSON.parse(prototypeStore.getItem('cp-template-filters')||'{}');}catch{return {};}};
  const [all,setAll]=useState(readTemplates),[query,setQuery]=useState<string>(()=>saved().query||''),[type,setType]=useState<string>(()=>saved().type||'全部'),[topic,setTopic]=useState<string>(()=>saved().topic||''),[page,setPage]=useState<number>(()=>saved().page||1);
  const [notice,setNotice]=useState('');
  useEffect(()=>{const refresh=()=>setAll(readTemplates());window.addEventListener('ai666-work-admin-change',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('ai666-work-admin-change',refresh);window.removeEventListener('storage',refresh);};},[]);
  const topics=[...new Set(all.filter(w=>w.status==='已公开').flatMap(w=>w.topics||[]))];
  const rows=all.filter(w=>w.status==='已公开'&&(type==='全部'||type==='热门'&&w.hotTemplate||type===w.mediaType)&&(!topic||w.topics?.includes(topic))&&[w.title,w.prompt,w.model,...(w.topics||[])].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>Number(b.hotTemplate)-Number(a.hotTemplate)||a.templateSortOrder-b.templateSortOrder||a.id.localeCompare(b.id));
  const maxPage=Math.max(1,Math.ceil(rows.length/6)),current=Math.min(page,maxPage);
  const visibleTemplates=rows.slice((current-1)*6,current*6);
  const models=useGenerationModels();
  const clearFilters=()=>{setQuery('');setTopic('');setType('全部');setPage(1);};
  useEffect(()=>{prototypeStore.setItem('cp-template-filters',JSON.stringify({query,type,topic,page:current}));},[query,type,topic,current]);
  const useTemplate=(id:string)=>{
    const row=readTemplates().find(w=>w.id===id&&w.status==='已公开');
    if(!row){setNotice('此模板已更新或下架，请重新选择。');setAll(readTemplates());return;}
    prototypeStore.setItem('cp-light-create-draft',JSON.stringify({type:row.mediaType==='视频'?'video':row.mediaType==='文本'?'text':'image',model:row.templateModel,templateModel:row.templateModel,prompt:row.prompt,ratio:row.generation?.ratio,quality:row.generation?.resolution,duration:row.generation?.duration,references:(row.references||[]).map((url,index)=>({url,name:row.title+' · 参考图 '+(index+1)}))}));
    go('create');
  };
  return <section className="cw-discovery cw-library">
    <div className="cw-library-controls">
      <nav aria-label="模板类型">
        {['全部','热门','图片','视频','文本','漫剧'].map(value=><button type="button" key={value} aria-pressed={type===value} onClick={()=>{setType(value);setPage(1);}}>{value}</button>)}
      </nav>
      <div className="cw-library-fields">
        <label className="cw-library-search">
          <img alt="" src="/home-prototype/icons/search-line.svg"/>
          <input aria-label="查找官方模板" placeholder="查找模板或提示词" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/>
        </label>
        <select aria-label="按话题筛选模板" value={topic} onChange={e=>{setTopic(e.target.value);setPage(1);}}>
          <option value="">全部话题</option>{topics.map(value=><option key={value}>{value}</option>)}
        </select>
      </div>
    </div>
    {notice&&<p role="status">{notice}</p>}
    {rows.length>0&&state!=='empty'?<>
      <div className="cw-template-grid" aria-label="公开模板">
        {visibleTemplates.map(work=>{
          const open=()=>go('work?id='+encodeURIComponent(work.id));
          const model=models.find(m=>m.code===work.templateModel)?.name||work.model||work.templateModel;
          const text=work.mediaType==='文本';
          const technical=[work.mediaType,model===work.mediaType+'生成'?'':model,work.generation?.ratio].filter(Boolean);
          return <article className="cw-template" key={work.id}>
            <button type="button" className="cw-template-cover" aria-label={'查看模板作品 '+work.title} onClick={open}>
              {text?<span className="cw-library-excerpt">{work.textBody||work.prompt}</span>
                :work.mediaType==='视频'&&work.video?<video src={work.video} muted playsInline preload="metadata" poster={work.images[0]||undefined}/>
                :work.images.length?<img src={work.images[0]} alt=""/>:<span className="cw-library-excerpt">{work.prompt}</span>}
              {work.mediaType==='视频'&&<span className="cw-library-play" aria-hidden="true"><img src="/home-prototype/icons/play-fill.svg" alt=""/></span>}
            </button>
            <div className="cw-template-content">
              <p className="cw-library-meta">{technical.join(' · ')}</p>
              <h2><button type="button" className="cw-template-title" onClick={open}>{work.title}</button></h2>
              {work.summary&&<p className="cw-library-summary">{work.summary}</p>}
              <div className="cw-template-actions">
                <button type="button" onClick={()=>useTemplate(work.id)}>使用模板 <span aria-hidden="true">↗</span></button>
                {work.prompt&&<details className="cw-library-prompt"><summary>查看提示词</summary><p>{work.prompt}</p></details>}
              </div>
            </div>
          </article>;
        })}
      </div>
      <nav aria-label="模板分页" className="cw-pagination">
        {maxPage>1&&<button disabled={current===1} onClick={()=>setPage(current-1)}>上一页</button>}
        <span>{maxPage>1?'第 '+current+' / '+maxPage+' 页 · ':''}{rows.length} 个模板</span>
        {maxPage>1&&<button disabled={current===maxPage} onClick={()=>setPage(current+1)}>下一页</button>}
      </nav>
    </>:<div className="cw-empty"><strong>没有找到符合条件的模板</strong><p>{query||topic||type!=='全部'?'换个关键词，或查看全部模板。':'公开的官方模板会出现在这里。'}</p>{(query||topic||type!=='全部')&&<button onClick={clearFilters}>清空筛选</button>}</div>}
  </section>;
}
function Contact(){
  const [channel,setChannel]=useState('community'),host=useRef<HTMLDivElement>(null);
  const business=channel==='business';
  return <section className="cw-contact"><div className="cw-directory-tools"><nav aria-label="联系渠道">{[['community','创作者社群'],['business','联系小助手']].map(([id,t])=><button key={id} aria-pressed={channel===id} onClick={()=>setChannel(id)}>{t}</button>)}</nav></div>
    <div className="cw-contact-card"><div><h2>{business?'使用咨询与反馈':'交流作品与创作方法'}</h2><p className="cw-contact-mobile-copy">保存二维码后，在常用扫码应用中打开图片。</p><p className="cw-contact-desktop-copy">用手机扫描二维码。</p></div><div ref={host}><QRCode value={'DEMO-AI666-CONTACT-'+channel} size={156} type="canvas"/><small>演示二维码</small></div><button onClick={()=>{const el=host.current?.querySelector('canvas');if(!el)return;const a=document.createElement('a');a.download=(business?'小助手':'社群')+'-演示二维码.png';a.href=el.toDataURL();a.click();}}>保存二维码</button></div>
  </section>;
}
export function DiscoveryPage(props:Props){return props.page==='model-plaza'?<ModelDirectory {...props}/>:props.page==='official-templates'?<Templates {...props}/>:<Contact/>;}
