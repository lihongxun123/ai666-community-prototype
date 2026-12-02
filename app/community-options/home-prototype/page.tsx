'use client';
/* oxlint-disable next/no-img-element -- Bundled research-prototype artwork is served from fixed local paths. */
/* oxlint-disable react/react-compiler -- Local navigation and session restoration run only in event handlers or mount effects. */
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- The dialog backdrop closes on pointer click; its content stops propagation. */
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import Link from 'next/link';
import '../content-card-tokens.css';
import './prototype.css';
import {LayoutSkeleton} from '../common-states/layout-skeleton';
import {HomeWorkCard} from '../home-gallery';
import {HomeCategories,homeCategoryFeed,useHomeBrowsing} from '../home-browsing';
import {HomeCampaign} from '../home-campaign';
import '../home-discovery.css';
import {prototypeStore} from '../c-prototype/storage';
import {DesktopHeader} from '../community-header';
import CreationWorkbench from './workbench';
import {useHomeTopics} from '../c-prototype/home-topics';
import {useB} from '../b-prototype/store';
import {contentCategories} from '../c-prototype/content-categories';
import {subscribeSlots,slotSnapshot,readPublishedSlots,resolveSlotTarget,homeBanner} from '../c-prototype/slots';

type Work={id:string;title:string;image:string;ratio:string;category:string;author:string;likes:string;source?:string;recordId?:string;type?:'视频'};
const A='/home-prototype/';
const works:Work[]=[
 {id:'girl',title:'夏日的转角',image:'girl',ratio:'9/16',category:'IP与文创',author:'周与斯',likes:'1.2k'},
 {id:'cat',title:'西瓜味的夏天',image:'cat',ratio:'1/1',category:'游戏',author:'小鹿',likes:'862'},
 {id:'portrait',title:'把阳光留在眼睛里',image:'portrait',ratio:'3/4',category:'摄影',author:'夏目川',likes:'2.3k'},
 {id:'cup',title:'柠檬与蓝花杯',image:'cup',ratio:'4/3',category:'电商营销',author:'鹿与光',likes:'328'},
 {id:'writing',title:'写给夏天的一封信',image:'writing',ratio:'4/3',category:'写作',author:'林间',likes:'216'},
 {id:'headphones',title:'只听见风的声音',image:'headphones',ratio:'1/1',category:'IP与文创',author:'Tide',likes:'1.8k'},
 {id:'sea',title:'日落之前',image:'sea',ratio:'16/9',category:'摄影',author:'陈屿',likes:'726',type:'视频'},
 {id:'tram',title:'下一站，海边',image:'tram',ratio:'4/3',category:'生活',author:'她与海',likes:'981'},
 {id:'underwater',title:'沉入一场蓝色的梦',image:'underwater',ratio:'9/16',category:'设计与视觉',author:'拾光',likes:'3.1k'},
 {id:'dog',title:'快乐没有理由',image:'dog',ratio:'1/1',category:'生活',author:'小野',likes:'1.1k'},
 {id:'interior',title:'在海边住一下午',image:'interior',ratio:'4/3',category:'生活',author:'林间',likes:'536'},
 {id:'anime',title:'风从蓝色花间经过',image:'anime',ratio:'4/3',category:'游戏',author:'Tide',likes:'982'},
 {id:'perfume',title:'一瓶夏日晴光',image:'perfume',ratio:'4/3',category:'电商营销',author:'鹿与光',likes:'617'},
 {id:'restore',title:'旧照修复练习',image:'restore',ratio:'4/3',category:'历史',author:'林间',likes:'1.4k'},
];
const categories=contentCategories;
const services:Record<string,string>={'AI应用':'/proposal-fusion/apps-index-v4.png','圈子':'/proposal-one/circles-index-v1.png','活动中心':'/proposal-fusion/activities-v1.png','AI商城':'/proposal-fusion/shop-v1.png','邀请有礼':'/proposal-fusion/invite-v2.png','通知':'/proposal-fusion/notifications-v1.png','积分':'/proposal-fusion/audit-points-v1.png','我的':'/proposal-fusion/my-center-v2.png'};
function Icon({name,className=''}:{name:string;className?:string}){return <img className={'hp-icon '+className} src={A+'icons/'+name+'-line.svg'} alt="" aria-hidden="true"/>;}

export default function HomePrototype({navigate,initialState='normal'}:{navigate?:(target:string)=>void;initialState?:string}={}){
 const contentDB=useB();
 const [viewState,setViewState]=useState(initialState);
 const topics=useHomeTopics(contentDB);
 useSyncExternalStore(subscribeSlots,slotSnapshot,()=> '');
 const slots=readPublishedSlots('pc'),banner=homeBanner(slots);
 const [category,setCategory]=useState(()=>{const saved=prototypeStore.getItem('cp-home-pc-category');return saved&&categories.includes(saved)?saved:'全部';}),[search,setSearch]=useState('');
 const [modal,setModal]=useState(''),[selected]=useState<Work|null>(null),[saved,setSaved]=useState<string[]>([]),[liked,setLiked]=useState<string[]>([]),[toast,setToast]=useState(''),[_signed]=useState(false);
 useEffect(()=>{if(new URLSearchParams(location.search).get('open')==='model-plaza'){if(navigate)navigate('model-plaza');else window.location.replace('/community-options/c-prototype?page=model-plaza&device=pc');}},[navigate]);
 const [prompt,setPrompt]=useState('');
 const dialog=useRef<HTMLDialogElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{if(modal){dialog.current?.showModal();document.body.style.overflow='hidden';}else{dialog.current?.close();document.body.style.overflow='';}return()=>{document.body.style.overflow='';};},[modal]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 const notify=(text:string)=>{setToast(text);if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),2500);};
 const route=(target:string)=>{if(navigate){navigate(target);return;}const [id,rest]=target.split('?');window.location.assign('/community-options/c-prototype?page='+id+(rest?'&'+rest:'')+'&origin=pc&device=pc');};
 const topicRoute=(id:string)=>route('topic?theme='+encodeURIComponent(id.replace(/^tp-/,'')));

 const chooseCategory=(value:string)=>{prototypeStore.setItem('cp-home-pc-category',value);setCategory(value);setSearch('');};
 const openWork=(work:Work)=>{if(work.recordId){route('work?id='+work.recordId+'&item='+work.image+(work.type==='视频'?'&state=video':''));return;}route('work?item='+work.image+(work.type==='视频'?'&state=video':work.id==='writing'?'&state=text':''));};
 const create=(_work?:Work)=>{if(prototypeStore.getItem('cp-auth')!=='1'){prototypeStore.setItem('cp-return','create');prototypeStore.setItem('cp-login-background','home');route('login');return;}route('create');};
 const toggleSave=(id:string)=>{setSaved(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);notify(saved.includes(id)?'已取消收藏':'已收藏');};
 const {available,filtered:categoryWorks}=homeCategoryFeed(contentDB,category);
 const {attachRoot,remember,expanded,setExpanded,resetCategory}=useHomeBrowsing(category,chooseCategory);
 const filtered = viewState === 'empty' ? [] : categoryWorks;
 const workLoading = viewState === 'loading';
 const workFailed = viewState === 'error';
 const showWorks = !workLoading && !workFailed && filtered.length > 0;
 const columns = Array.from({length:5}, () => [] as typeof filtered);
 const topicColumns = Math.min(2, topics.length);
 const firstRowWorks = columns.length - topicColumns;
 if (showWorks) filtered.forEach((work,index) => {
  const column = index < firstRowWorks ? index + topicColumns : (index - firstRowWorks) % columns.length;
  columns[column].push(work);
 });
 const shortcuts = slots.filter(slot => slot.type === '金刚区');
 return <div ref={attachRoot} onClickCapture={remember} className="hp-root">
  <DesktopHeader go={route} onHome={()=>{chooseCategory('全部');window.scrollTo({top:0,behavior:'smooth'})}} onModels={()=>route('model-plaza')}/>
  <main className="hp-main">
   {banner&&<HomeCampaign key={banner.image} banner={banner} open={route} unavailable={viewState==="image-error"}/>}
   {shortcuts.length>0&&<section className="hp-shortcuts" aria-label="快捷创作">{shortcuts.map(slot=>{const target=resolveSlotTarget(slot.target)?.page||'home';const [sub,icon]=({'MakeNow':['无限画布','brush'],'一句话生成':['图片、剧本和视频','play-circle'],'模型直通车':['查看模型和价格','box-3'],'发布帖子':['分享经验或提问','chat-3']} as Record<string,string[]>)[slot.target]||['','arrow-right-s'];return <button key={slot.id} onClick={()=>target==='makenow'?route('canvas-handoff'):target==='create'?create():route(target)}><Icon name={icon}/><span><strong>{slot.title}</strong>{sub&&<small>{sub}</small>}</span><Icon name="arrow-right-s"/></button>;})}</section>}
   <section id="hp-feed" className="hp-feed" aria-labelledby="hp-feed-title">
   <header className="hp-discovery">
    <h1 id="hp-feed-title">看作品，学方法</h1>
    <nav aria-label="发现创作">
     <button onClick={()=>route('tutorials')}>看教程<Icon name="arrow-right-s"/></button>
     <button onClick={()=>route('topics')}>逛专题<Icon name="arrow-right-s"/></button>
    </nav>
   </header>
    <HomeCategories categories={categories} available={available} value={category} onChange={chooseCategory}
      expanded={expanded} setExpanded={setExpanded} status={workLoading||workFailed?'':category+'，'+filtered.length+' 件爆款作品'}/>
    {search&&<div className="hp-search-summary"><span>“{search}” · {filtered.length} 项内容</span><button onClick={()=>setSearch('')}>清除搜索<Icon name="close"/></button></div>}
    {(topicColumns>0||showWorks)&&<div className="hp-waterfall">{columns.map((column,index)=>
     <div className="hp-column" key={index}>
      {index<topicColumns&&<div className="hp-topic-stack">{topics.filter((_,topicIndex)=>topicIndex%topicColumns===index).map(topic=>
       <button key={topic.id} className="hp-topic" data-home-target={'topic?theme='+encodeURIComponent(topic.id.replace(/^tp-/,''))} onClick={()=>topicRoute(topic.id)}>
        {topic.image&&<img src={topic.image} alt="" />}
        <span className="hp-topic-copy"><strong>{topic.title}</strong><span>专题 · {topic.count} 项内容</span></span>
       </button>
      )}</div>}
      {column.map(work=><HomeWorkCard key={work.id} work={work} open={route} unavailable={viewState==='image-error'}/>)}
     </div>
    )}</div>}
    {workLoading?<LayoutSkeleton kind="grid"/>:workFailed?
     <output className="hp-empty"><h2>作品加载失败</h2><button onClick={()=>setViewState('normal')}>重试</button></output>:
     !showWorks&&<div className="hp-empty"><Icon name="search"/><h2>{category==='全部'?'暂无爆款作品':'「'+category+'」暂无爆款作品'}</h2><button onClick={()=>{resetCategory();setViewState('normal')}}>浏览全部</button></div>}
    {viewState==='more-error'&&<output className="hp-empty"><p>更多作品加载失败</p><button onClick={()=>setViewState('normal')}>重试</button></output>}
   </section>
  </main>
  <button className="hp-floating-create" aria-label="打开轻创作体验" onClick={()=>create()}><Icon name="add"/><span>开始创作</span></button>
  {toast&&<output className="hp-toast"><Icon name="check"/>{toast}</output>}
  <dialog ref={dialog} className={'hp-dialog '+(modal==='create'?'hp-create-dialog':'')} onCancel={()=>setModal('')} onClick={e=>{if(e.target===e.currentTarget)setModal('');}}><div className="hp-dialog-body"><button className="hp-close" aria-label="关闭" onClick={()=>setModal('')}><Icon name="close"/></button>
  {modal==='work'&&selected&&<div className="hp-detail"><div className="hp-detail-image"><img src={A+selected.image+'.png'} alt={selected.title}/>{selected.type==='视频'&&<span className="hp-video-note">视频封面预览 · 00:03</span>}</div><aside><span className="hp-eyebrow">{selected.category}</span><h1>{selected.title}</h1><div className="hp-author"><img src={A+'portrait.png'} alt=""/><span>{selected.author}<small>分享每一次创作</small></span></div><p>用光线、色彩和一点想象，留下这个瞬间。</p><div className="hp-detail-actions"><button onClick={()=>setLiked(v=>v.includes(selected.id)?v.filter(x=>x!==selected.id):[...v,selected.id])} aria-pressed={liked.includes(selected.id)}><Icon name="heart"/>{liked.includes(selected.id)?'已喜欢':selected.likes}</button><button onClick={()=>toggleSave(selected.id)} aria-pressed={saved.includes(selected.id)}><Icon name="bookmark"/>{saved.includes(selected.id)?'已收藏':'收藏'}</button></div><button className="hp-primary" onClick={()=>create(selected)}><Icon name="sparkling"/>{'一键同款'}</button><small className="hp-muted">使用相同灵感，创作你的版本。</small></aside></div>}
  <CreationWorkbench active={modal==='create'} seed={selected} notify={notify}/>
  {modal==='topics'&&<section className="hp-topic-dialog"><h2>精选专题</h2><div>{topics.map(t=><button key={t.id} onClick={()=>{chooseCategory(t.category);setModal('');document.getElementById('hp-feed')?.scrollIntoView({behavior:'smooth'});}}><img src={t.image} alt=""/><strong>{t.title}<Icon name="arrow-right-s"/></strong></button>)}</div></section>}
  {modal==='saved'&&<section className="hp-topic-dialog"><h2>我的收藏</h2>{saved.length?<div>{works.filter(w=>saved.includes(w.id)).map(w=><button key={w.id} onClick={()=>openWork(w)}><img src={A+w.image+'.png'} alt=""/><strong>{w.title}</strong></button>)}</div>:<p>还没有收藏，遇到喜欢的作品可以先留在这里。</p>}</section>}
  {modal==='flash'&&<section className="hp-flash"><h2>发布帖子</h2><textarea aria-label="闪念内容" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="一个想法、一次发现，都值得记录。"/><button className="hp-primary" disabled={!prompt.trim()} onClick={()=>{notify('已保存闪念草稿');setModal('');}}>保存草稿</button></section>}
  {(modal==='MakeNow'||modal==='模型广场')&&<section className="hp-external"><Icon name={modal==='MakeNow'?'brush':'box-3'}/><h2>{modal}</h2><p>{modal==='MakeNow'?'在无限画布中继续创作。':'查找适合你的模型服务。'}</p>{modal==='MakeNow'?<button className="hp-primary" onClick={()=>route("canvas-handoff")}>前往 MakeNow 画布<Icon name="external-link"/></button>:<a className="hp-primary" href="https://duoyuanx.com/pricing" target="_blank" rel="noopener noreferrer">打开模型广场<Icon name="external-link"/></a>}</section>}
  {services[modal]&&<section className="hp-service-preview"><h2>{modal}</h2><img src={services[modal]} alt={modal+'页面概念'}/><Link href="/community-options/fusion/gallery">查看完整页面说明<Icon name="arrow-right-s"/></Link></section>}
  </div></dialog>
 </div>;
}
