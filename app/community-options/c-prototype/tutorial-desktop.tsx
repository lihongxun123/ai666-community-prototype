'use client';
/* oxlint-disable next/no-img-element -- Local prototype assets. */
import {useState,type ReactNode} from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {communityTutorials} from './community-landing';
import {Comments} from './reading';
import {ActionBar} from './content-actions';
import {useB} from '../b-prototype/store';
import './tutorial-desktop.css';
import {TutorialChapterNav} from './tutorial-chapter-nav';
import {publicTutorialRows} from './tutorial-public';
import {TutorialMaterial,TutorialExample} from './tutorial-material';
type Go=(page:string)=>void;
export function TutorialDesktopList({go}:{go:Go}){
 const [category,setCategory]=useState('全部');const db=useB();
 const tutorials=publicTutorialRows(db.records,communityTutorials);const rows=tutorials.filter(t=>category==='全部'||t.topic===category);
 return <section className="td-list">
  <header className="td-banner"><img src="/home-prototype/tutorial-banner.webp" alt=""/><div><h1>AI 创作教程</h1></div></header>
  <nav className="td-filters" aria-label="教程分类">
    {['全部',...new Set(tutorials.map(t=>t.topic))].map(c=><button key={c} aria-pressed={c===category} onClick={()=>setCategory(c)}>{c}</button>)}
  </nav>
  <div className="td-grid">{rows.map(t=><button className="td-card" key={t.id} onClick={()=>go(t.target||'tutorial?item='+t.id)}>
    <TutorialMaterial className="td-card-material" kind={t.material} cover={t.cover}/>
    <small>{[t.topic,t.author].filter(Boolean).join(' · ')}</small>
    <h2>{t.title}</h2>
    {t.summary&&<p>{t.summary}</p>}
  </button>)}</div>
  {!rows.length&&<p className="td-end">该分类暂无教程</p>}
 </section>;
}
const fallback:Record<string,string[][]>={restore:[['判断破损','保留原始文件，先辨认划痕、缺失与偏色的位置，区分需要修复和应当保留的细节。'],['分步修复','先处理大面积破损，再检查人物表情与衣物边缘。每一步另存版本，方便对照。'],['复查与保存','将原图与结果按相同比例查看，确认没有改变人物特征，再保存最终版本。']],product:[['准备主体','选择轮廓清晰的产品照片，明确材质、主色和需要保留的标识。'],['比较光线','固定产品与镜头，只调整光线方向。对比高光和阴影，选择主体最清楚的版本。'],['整理结果','检查产品形状与材质是否保持一致，记录有效条件用于下一次创作。']]};
export type TutorialDetailContent={title:string;topic:string;author:string;summary:string;cover:string;sections:[string,ReactNode][];intro?:ReactNode;related?:ReactNode;overviewExtra?:ReactNode;conditions?:string;target:string;commentId:string};
export function TutorialDesktopDetail({id,go,published}:{id:string;go:Go;published?:TutorialDetailContent}){
 const sample=communityTutorials.find(t=>t.id===id)||communityTutorials[0];
 const t=published||sample;
 const sections=published?published.sections:sample.sections.length?sample.sections:fallback[id]||[];
 const target=published?.target||'tutorial?item='+id;
 const jump=(index:number)=>document.getElementById(sections.length?'td-step-'+index:'td-body-start')?.scrollIntoView({behavior:'smooth',block:'start'});
 return <section className="td-detail"><header className="td-hero">{(t.cover||(!published&&sample.material))&&<div className="td-cover"><TutorialMaterial className="td-detail-material" cover={t.cover} kind={published?undefined:sample.material}/></div>}<div className="td-overview"><div className="td-meta">{[t.topic,published?published.author:sample.author||'多元拾光官方'].filter(Boolean).join(' · ')}</div><h1>{t.title}</h1>{t.summary&&<p>{t.summary}</p>}{sections.length>0&&<div className="td-outcomes"><h2>{published?'本篇内容':'本节你将完成'}</h2>{sections.slice(0,3).map(([heading],i)=><button key={i} onClick={()=>jump(i)}><span>{i+1}</span>{heading}</button>)}</div>}{published?.overviewExtra}<button className="td-start" onClick={()=>jump(0)}>开始学习 →</button>{!published&&sample.views>0&&<small className="td-meta">{sample.views} 次阅读</small>}</div></header><div className="td-reading"><TutorialChapterNav sidebar chapters={sections.map(([title],index)=>({id:'td-step-'+index,title}))}><button type="button" onClick={()=>document.getElementById('td-comments')?.scrollIntoView({behavior:'smooth'})}>评论与交流</button></TutorialChapterNav><article className="td-article"><div id="td-body-start">{published?.intro}</div>{sections.map(([heading,body],i)=><section key={i} id={'td-step-'+i}><h2>{heading}</h2>{typeof body==='string'?<Markdown remarkPlugins={[remarkGfm]}>{body}</Markdown>:body}{!published&&i===0&&<TutorialExample kind={sample.material}/>}{!published&&id==='variable'&&i===0&&<Markdown remarkPlugins={[remarkGfm]}>{"### 写下一条基准提示词\n\n先明确主体、环境和角度，再做比较。\n\n~~~text\n一只白色陶瓷杯，放在浅灰色台面上，平视，产品摄影，背景简洁。\n~~~"}</Markdown>}{!published&&id==='variable'&&i===1&&<Markdown remarkPlugins={[remarkGfm]}>{"### 记录每轮结果\n\n- 先比较光线，再决定构图。\n- 每轮只改变一项，保存对应结果。\n\n| 调整项 | 观察重点 | 后续处理 |\n| --- | --- | --- |\n| 侧光 | 杯身轮廓是否清楚 | 保留清楚的轮廓 |\n| 背景 | 是否干扰主体 | 减少不必要的装饰 |\n\n不要同时改变主体、角度和风格，否则难以判断变化来自哪里。"}</Markdown>}</section>)}<>{published?.conditions&&<p className="published-reading-conditions">{published.conditions}</p>}{published?.related}</><ActionBar kind="tutorial" target={target} title={t.title} go={go} onComment={()=>document.getElementById('td-comments')?.scrollIntoView({behavior:'smooth'})}/><div id="td-comments" className="td-comments"><Comments inline kind={published?.commentId||'tutorial-'+id} target={target} go={go}/></div></article></div></section>;
}
