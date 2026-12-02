'use client';
import {hiddenPublicTarget} from './content-visibility';
import {TransientFeedback} from './transient-feedback';
/* oxlint-disable next/no-img-element -- Local prototype assets. */
import {createPortal} from 'react-dom';
import { useEffect,useState,useSyncExternalStore } from 'react';
import './topic-showcase.css';
import {TopicSections,topicImage,type TopicDisplaySection} from './topic-sections';
import {readOperations,publicOperationRows,type OpRow,type TopicSection} from '../b-prototype/operations-model';
import {DesktopTopic} from './topic-desktop';
import {useB,type Content} from '../b-prototype/store';
export const topicPages = [
  {
    id: 'topics',
    title: '专题',
    module: '专题',
    states: ['normal', 'loading', 'empty', 'error', 'more-error'],
  },
  {
    id: 'topic',
    title: '专题详情',
    module: '专题',
    states: [
      'normal',
      'loading',
      'error',
      'empty',
      'removed',
    ],
  },
];
const themes = [
  ['perfume', '电商营销', '从产品图片到展示短片', 'topic'],
  ['anime', '角色创作', '角色设计与表达', 'topic?theme=character'],
  ['restore', '图像修复', '修复方法与案例', 'topic?theme=restore'],
  ['writing', '写作表达', '文字组织与内容表达', 'topic?theme=writing'],
  ['portrait','人像修复练习','从肤色到细节的修复练习','topic?theme=repair'],
  ['perfume','商品上新内容指南','从卖点梳理到商品套图，再到视频表达','topic?theme=launch'],
];
type TopicPreview={cover:string;title:string;kind:string;target:string};
const topicPreviews:Record<string,TopicPreview[]>={
 perfume:[{cover:'perfume',title:'一瓶夏日晴光',kind:'作品',target:'work?item=perfume'},{cover:'cup',title:'柠檬与蓝花杯',kind:'作品',target:'work?item=cup'},{cover:'writing',title:'产品背景与光线的搭配',kind:'教程',target:'tutorial?item=product'}],
 character:[{cover:'anime',title:'风从蓝色花间经过',kind:'作品',target:'work?item=anime'},{cover:'underwater',title:'沉入一场蓝色的梦',kind:'作品',target:'work?item=underwater'},{cover:'girl',title:'夏日的转角',kind:'作品',target:'work?item=girl'}],
 restore:[{cover:'restore',title:'旧照修复练习',kind:'作品',target:'work?item=restore'},{cover:'portrait',title:'旧照片修复：从判断破损到复查',kind:'教程',target:'tutorial'},{cover:'restore',title:'旧照片修复',kind:'AI 应用',target:'app?item=restore'}],
 writing:[{cover:'writing',title:'文案改写',kind:'AI应用',target:'app?item=copy'},{cover:'interior',title:'写给夏天的一封信',kind:'文字作品',target:'work?item=letter'}],
 repair:[{cover:'portrait',title:'人像修复：保留自然肤色',kind:'作品',target:'work?item=repair-portrait'},{cover:'restore',title:'旧照修复练习',kind:'作品',target:'work?item=restore'},{cover:'writing',title:'旧照片修复：从判断破损到复查',kind:'教程',target:'tutorial'}]
};
// The preview and detail share the same curated selection.
topicPreviews.perfume.push({cover:'perfume',title:'产品换背景',kind:'AI应用',target:'app?item=background'},{cover:'sea',title:'产品短片制作',kind:'AI应用',target:'app?item=video'},{cover:'interior',title:'在海边住一下午',kind:'作品',target:'work?item=interior'});
topicPreviews.character.push({cover:'cat',title:'西瓜味的夏天',kind:'作品',target:'work?item=cat'},{cover:'portrait',title:'把阳光留在眼睛里',kind:'作品',target:'work?item=portrait'},{cover:'dog',title:'快乐没有理由',kind:'作品',target:'work?item=dog'});
topicPreviews.restore.push({cover:'portrait',title:'保留自然肤色',kind:'作品',target:'work?item=repair-portrait'},{cover:'interior',title:'空间照片修复练习',kind:'作品',target:'work?item=repair-interior'},{cover:'cat',title:'宠物照片细节修复',kind:'作品',target:'work?item=repair-pet'});
topicPreviews.repair.push({cover:'anime',title:'角色图像修复与配色',kind:'作品',target:'work?item=repair-color'},{cover:'interior',title:'空间照片修复练习',kind:'作品',target:'work?item=repair-interior'},{cover:'cat',title:'宠物照片细节修复',kind:'作品',target:'work?item=repair-pet'});
type TopicRow={id:string;title:string;status:string;detail?:string};
type TopicConfig={title:string;intro?:string;cover?:string;refs:string[];sections?:TopicSection[]};
const subscribeTopics=(cb:()=>void)=>{window.addEventListener('bp-slots-change',cb);window.addEventListener('bp-operations-change',cb);window.addEventListener('storage',cb);return()=>{window.removeEventListener('bp-slots-change',cb);window.removeEventListener('bp-operations-change',cb);window.removeEventListener('storage',cb);};};
const topicSnapshot=()=>[sessionStorage.getItem('bp-operations-management-v1'),sessionStorage.getItem('bp-op-topics'),...Object.keys(sessionStorage).filter(key=>key.startsWith('bp-op-topic-public-')).sort().map(key=>sessionStorage.getItem(key))].join('|');
const targetForRef=(id:string)=>id==='resource-1'?'app?item=restore':/^(work|post|tutorial|app|resource)-/.test(id)?id.split('-')[0]+'?id='+encodeURIComponent(id):'';
const topicTarget=(id:string)=>id==='tp-perfume'?'topic':'topic?theme='+encodeURIComponent(id.replace(/^tp-/,''));
const topicKey=(target:string)=>new URLSearchParams(target.split('?')[1]||'').get('theme')||'perfume';
const seededTopicCard=(topicId:string,id:string)=>{
  const [kind,...item]=id.split('-');
  const target=kind+'?item='+item.join('-');
  const card=topicPreviews[topicId.replace(/^tp-/,'')]?.find(preview=>preview.target===target);
  return card&&!hiddenPublicTarget(card.target)?card:undefined;
};

function readTopicConfig(id:string,operations:OpRow[]):TopicConfig|null{
  if(typeof window==='undefined')return null;
  try{
    const raw=sessionStorage.getItem('bp-op-topic-public-'+id);
    if(raw)return JSON.parse(raw) as TopicConfig;
  }catch{/* Use public operations data if the saved preview is unreadable. */}
  const row=operations.find(item=>item.id===id&&item.status==='已发布');
  return row?{title:row.name,intro:row.summary,cover:typeof row.cover==='string'?row.cover:undefined,
    refs:Array.isArray(row.refs)?row.refs.map(String):[],sections:row.sections}:null;
}

function configuredTopicCard(records:Content[],topicId:string,id:string,cover:string):TopicPreview[]{
  const record=records.find(item=>item.id===id);
  if(!record){
    const sample=seededTopicCard(topicId,id);
    return sample?[sample]:[];
  }
  const target=targetForRef(id);
  if(record.publicStatus!=='公开'||!record.public||!target||hiddenPublicTarget(target))return [];
  const kind={work:'作品',app:'AI应用',tutorial:'教程',post:'帖子',resource:'资源'}[record.kind];
  const publicCover=record.kind==='work'&&/\.(png|jpe?g|webp)(\?|$)/i.test(record.public.core||'')?record.public.core:record.public.cover;
  return [{cover:publicCover||cover,title:record.public.title,kind,target}];
}

function publicTopicCards(records:Content[],key:string,cover:string,config:TopicConfig|null){
  if(config)return config.refs.flatMap(id=>configuredTopicCard(records,'tp-'+key,id,cover));
  return (topicPreviews[key]||topicPreviews.perfume).flatMap(card=>{
    if(hiddenPublicTarget(card.target))return [];
    const [kind,query]=card.target.split('?');
    const q=new URLSearchParams(query||'');
    const item=q.get('item');
    const id=q.get('id')||(kind==='app'&&item==='restore'?'resource-1':
      !item||item==='restore'||item==='copy'?kind+'-1':kind+'-'+item);
    return records.some(entry=>entry.id===id)?configuredTopicCard(records,'tp-'+key,id,card.cover):[card];
  });
}

function hasVisibleTopicItem(records:Content[],id:string){
  try{
    const raw=sessionStorage.getItem('bp-op-topic-public-'+id);
    if(raw){
      const {refs}=JSON.parse(raw) as {refs:string[]};
      return refs.some(ref=>{
        const record=records.find(item=>item.id===ref);
        return record?record.publicStatus==='公开'&&record.public&&!hiddenPublicTarget(targetForRef(ref)):seededTopicCard(id,ref);
      });
    }
  }catch{/* Use the seeded topic when the saved preview is unavailable. */}
  return id!=='tp-restore'||records.some(record=>record.id==='tutorial-1'&&record.publicStatus==='公开');
}

export function usePublicTopicDirectory(records:Content[]){
  useSyncExternalStore(subscribeTopics,topicSnapshot,()=>'');
  const operations=publicOperationRows(readOperations().rows.topics);
  const rows:TopicRow[]|null=typeof window==='undefined'?null:(()=>{try{const stored=JSON.parse(sessionStorage.getItem('bp-op-topics')||'null') as TopicRow[]|null;if(!stored)return null;const launch=operations.find(r=>r.id==='tp-launch');return launch&&!stored.some(r=>r.id===launch.id)?[...stored,{id:launch.id,title:launch.name,status:launch.status,detail:launch.summary}]:stored;}catch{return null;}})();
  const visibleThemes=rows?rows.filter(row=>row.status==='已发布'&&hasVisibleTopicItem(records,row.id)).map(row=>{
    const target=topicTarget(row.id);
    const base=themes.find(theme=>theme[3]===target)||themes[0];
    const operation=operations.find(item=>item.id===row.id);
    return [typeof operation?.cover==='string'&&operation.cover||base[0],row.title,row.detail||base[2],target];
  }):themes.flatMap(theme=>{
    const key=topicKey(theme[3]);
    const id='tp-'+key;
    if(!hasVisibleTopicItem(records,id)||id==='tp-writing'&&!records.some(record=>record.id==='app-1'&&record.publicStatus==='公开'))return [];
    const row=operations.find(item=>item.id===id);
    return [row?.sections?.length?[typeof row.cover==='string'&&row.cover||theme[0],row.name,row.summary||theme[2],theme[3]]:theme];
  });
  return {rows,visibleThemes,operations};
}
export function TopicsPage({
  page,
  state,
  go,
  backToHome,
}: {
  page: string;
  state: string;
  go: (p: string) => void;
  backToHome?: () => void;
}) {
  const [shareSlot,setShareSlot]=useState<HTMLElement|null>(null);
  useEffect(()=>{queueMicrotask(()=>setShareSlot(document.getElementById('topic-share-slot')))},[]);
  const contentDB=useB();
  const {rows,visibleThemes,operations}=usePublicTopicDirectory(contentDB.records);
  const tutorialVisible=contentDB.records.find(r=>r.id==='tutorial-1')?.publicStatus==='公开';
  const appVisible=contentDB.records.find(r=>r.id==='app-1')?.publicStatus==='公开';
  const [retry, setRetry] = useState(false),
    [notice, setNotice] = useState('');
  const s = retry ? 'normal' : state;
  const params =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : null;
  const theme = params?.get('theme') || '';
  const selectedId='tp-'+(theme||'perfume');
  const selectedRow=rows?.find(r=>r.id===selectedId);
  const config=readTopicConfig(selectedId,operations);
  const topic =
    theme === 'repair' ? themes[4] : theme === 'character'
      ? themes[1]
      : theme === 'restore'
        ? themes[2]
        : theme === 'writing'
          ? themes[3]
          : themes[0];
  const single = s === 'single' || theme === 'restore' || theme === 'repair';
  if (s === 'loading')
    return (
      <div className={'cp-content-skeleton '+(page==='topics'?'is-list':'is-detail')} aria-label="加载中" aria-busy="true">
        {page==='topics'?Array.from({length:3},(_,i)=><div className="cp-skeleton-topic" key={i}><span /><span /></div>):<><div className="cp-skeleton-hero"/><div className="cp-skeleton-heading"/><div className="cp-skeleton-line"/><div className="cp-skeleton-line short"/><div className="cp-skeleton-tabs"/><div className="cp-skeleton-grid">{[0,1,2,3].map(i=><div key={i}><div className="cp-skeleton-image"/><div className="cp-skeleton-line"/></div>)}</div></>}
      </div>
    );
  if (s === 'error')
    return (
      <section className="cp-state">
        <h2>加载失败</h2>
        <button className="cp-button" onClick={() => setRetry(true)}>
          重试
        </button>
      </section>
    );
  if (s === 'removed' || (page === 'topics' && (s === 'empty' || visibleThemes.length===0)))
    return (
      <section className="cp-state">
        <h2>
          {s === 'removed'
            ? '专题暂不可访问'
            : page === 'topics'
              ? '暂无专题'
              : '暂无可浏览内容'}
        </h2>
        <button
          className="cp-button"
          onClick={() => go(page === 'topics' ? 'home' : 'topics')}
        >
          {page === 'topics' ? '返回首页' : '浏览其他专题'}
        </button>
      </section>
    );
  if(page==='topics'&&params?.get('device')==='pc')return (
    <div className="topic-showcases" aria-label="精选专题">
      {visibleThemes.map(([cover,name,desc,target])=>{
        const key=topicKey(target);
        const config=readTopicConfig('tp-'+key,operations);
        const cards=publicTopicCards(contentDB.records,key,cover,config);
        return <section key={target} className={'topic-showcase tone-'+key}>
          <div className="topic-showcase-art">
            <img src={topicImage(config?.cover||cover)} alt=""/>
            <div className="topic-showcase-copy">
              <h2>{name}</h2><p>{desc}</p>
              <small className="topic-showcase-count">{cards.length} 项精选内容</small>
              <button onClick={()=>go(target)} aria-label={'查看专题：'+name}>查看专题 <img src="/home-prototype/icons/arrow-right-line.svg" alt=""/></button>
            </div>
          </div>
          <div className="topic-showcase-content">
            <div className="topic-showcase-caption"><span>精选内容</span><button onClick={()=>go(target)} aria-label={'查看'+name+'的全部内容'}>查看全部 <span aria-hidden="true">↗</span></button></div>
            <div className="topic-showcase-grid">
              {cards.slice(0,6).map(card=><button className="topic-showcase-item" key={card.target} onClick={()=>go(card.target)} aria-label={'查看'+card.kind+'：'+card.title}>
                <div className="topic-showcase-image"><img src={topicImage(card.cover)} alt=""/><span>{card.kind}</span></div>
                <div className="topic-showcase-item-title"><strong>{card.title}</strong><img src="/home-prototype/icons/arrow-right-s-line.svg" alt=""/></div>
              </button>)}
            </div>
          </div>
        </section>;
      })}
      {s==='more-error'?<div className="cp-state cp-small"><p>更多专题加载失败</p><button onClick={()=>setRetry(true)}>重试</button></div>:<p className="cp-end">已浏览全部专题</p>}
    </div>
  );
  if (page === 'topics')
    return (
      <>
        <div className="cp-topic-list">
          {visibleThemes.map(([img, name, desc, target]) => (
            <button
              key={name}
              onClick={() => go(target)}
              aria-label={name}
              className="cp-topic-card"
            >
              <img src={topicImage(img)} alt="" />
              <span>
                <strong>{name}</strong>
                <small>{desc}</small>
              </span>
            </button>
          ))}
        </div>
        {s === 'more-error' ? (
          <div className="cp-state cp-small">
            <p>更多专题加载失败</p>
            <button onClick={() => setRetry(true)}>重试</button>
          </div>
        ) : (
          <p className="cp-end">没有更多了</p>
        )}
      </>
    );
  const cover = single && s === 'single' ? themes[2] : topic;
  if(theme&&!Object.hasOwn(topicPreviews,theme)&&!selectedRow&&!config||rows&&(selectedRow?.status!=='已发布'||!hasVisibleTopicItem(contentDB.records,selectedId)))return <section className="cp-state"><h2>专题暂不可访问</h2><button className="cp-button" onClick={()=>go('topics')}>浏览其他专题</button></section>;
  if((theme==='restore'&&!tutorialVisible)||(theme==='writing'&&!appVisible))return <section className="cp-state"><h2>专题暂不可浏览</h2><p>当前没有公开内容。</p><button className="cp-button" onClick={()=>go('topics')}>浏览其他专题</button></section>;
  const intro=config?.intro||selectedRow?.detail||cover[2];
 const cardForRef=(id:string)=>configuredTopicCard(contentDB.records,selectedId,id,cover[0]);
 const groupedSections:TopicDisplaySection[]=s==='empty'?[]:(config?.sections||[]).map(x=>({...x,cards:x.refs.flatMap(cardForRef)})).filter(x=>x.cards.length);
 const isGrouped=!!config?.sections?.length;
  const cards=s==='empty'?[]:publicTopicCards(contentDB.records,theme||'perfume',cover[0],config);
  const shareButton=<button onClick={async()=>{
        try{
          const share=new URL('/community-options/c-prototype',location.origin);share.searchParams.set('page','topic');if(theme)share.searchParams.set('theme',theme);
          await navigator.clipboard.writeText(share.toString());setNotice('链接已复制');
        }catch{setNotice('复制失败，请重试');}
      }}><img src="/home-prototype/icons/share-forward-line.svg" alt=""/>分享</button>;
  if(params?.get('device')==='pc') {
    return <><DesktopTopic backToHome={backToHome} key={selectedId} title={config?.title||selectedRow?.title||cover[1]} intro={intro} cards={cards} sections={isGrouped?groupedSections:[]} cover={config?.cover||cover[0]} share={shareButton} go={go}/><TransientFeedback message={notice} onClear={()=>setNotice('')}/></>;
  }
  return (
    <article className="cp-topic-detail">
      <div className="cp-topic-hero">
        <img src={topicImage(config?.cover||cover[0])} alt=""/>
        <div><h2>{config?.title||selectedRow?.title||cover[1]}</h2><p>{intro}</p></div>
      </div>
      {shareSlot?createPortal(shareButton,shareSlot):<div className="cp-topic-tools">{shareButton}</div>}
      <TransientFeedback message={notice} onClear={()=>setNotice('')}/>
      {isGrouped && s !== 'empty' ? (
        groupedSections.length ? <TopicSections sections={groupedSections} go={go}/> : <p className="cp-end">暂无可浏览内容</p>
      ) : cards.length ? (
        [...new Set(cards.map(card=>card.kind))].map(kind=><section className="cp-section" key={kind}>
          <h2>{kind}</h2>
          {cards.filter(card=>card.kind===kind).map(card=><button className="cp-row" type="button" key={card.target} onClick={()=>go(card.target)}>
            <img src={topicImage(card.cover)} alt=""/><span><strong>{card.title}</strong></span><span aria-hidden="true">›</span>
          </button>)}
        </section>)
      ) : (
        <section className="cp-state">
          <h2>暂无可浏览内容</h2>
          <button className="cp-button" onClick={()=>go('topics')}>浏览其他专题</button>
        </section>
      )}
    </article>
  );
}

