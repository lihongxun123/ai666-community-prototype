/* oxlint-disable next/no-img-element -- Existing local prototype media. */
'use client';
import {publicTutorialRows, type TutorialCard} from './tutorial-public';
import {TutorialMaterial} from './tutorial-material';
import {publicWorkRows} from './public-work-rows';
import {AuthorPortrait,publicAuthorPhoto} from './public-author';
import {useEffect,useRef,useState} from 'react';
import {prototypeStore as store} from './storage';
import {sampleCircles,postTarget,circleTarget,publicPostRows,contentMediaSrc,postDateOrder} from './content-data';
import {useB} from '../b-prototype/store';

import './community-landing.css';
import {communityTab} from './community-navigation';
import {ActionBar} from './content-actions';
import {WorkFeed} from './work-feed';
import {communityWorkSamples} from './public-work-catalog';
import {contentCategories,mobileContentCategories,normalizeContentCategory,sampleWorkCategories} from './content-categories';
type Go=(target:string)=>void;
const pic=contentMediaSrc;
const Icon=({name}:{name:string})=><img className="cl-icon" src={'/home-prototype/icons/'+name+'-line.svg'} alt=""/>;
export const communityTutorials:TutorialCard[]=[
 {id:'repair-color',title:'照片修复：如何检查肤色与明暗',cover:'restore',material:'skin',topic:'影像处理',views:0,summary:'锁定人脸明暗，再对比校色前后的肤色。',sections:[['保留基准','复制原图，在同一亮度和同一缩放比例下打开对比。'],['核对肤色','只调小幅色偏。用脸颊与颈部比较，避免把阴影当成偏色。'],['确认结果','切换原图检查面部高光是否还在，再保存校色版。']]},
 {id:'repair-texture',title:'人像修复：保留纹理的检查步骤',cover:'restore',material:'fabric',topic:'影像处理',views:0,summary:'先对照衣物、发丝和皮肤，再决定是否回退修复。',sections:[['选三处细节','先记录衣纹、发丝与皮肤的原始表现，标出复查位置。'],['检查颗粒','按相同倍率对照修复前后。局部过平或出现新纹理时，撤回相应区域。'],['保留可比结果','保存原图与修复版，比较缩放时优先使用同一倍率。']]},
 {id:'repair-background',title:'照片修复：处理背景与人物边缘',cover:'restore',material:'edge',topic:'影像处理',views:0,summary:'单独圈出背景破损，避免把修补扩展到人物。',sections:[['分清边缘','先画出人物和背景的分界。给人脸、手臂等轮廓留下保护范围。'],['局部修补','从不贴人物的背景划痕开始。每次只圈住一小块区域。'],['检查交界','在大图里回看轮廓和背景过渡，确认没有变形、重影或新的边线。']]},
 {id:'context',title:'多轮对话越改越偏？发一段“当前版本说明”把任务拉回来',cover:'',material:'brief',summary:'交代沿用的部分，再单独写出这一轮要改的两句话。',topic:'文字创作',views:66,sections:[['整理当前版本','把已经确认的目标、保留内容和本轮要修改的部分写清楚，避免把旧意见和新要求混在一起。'],['发起下一轮修改','将当前稿件与本轮要求一起提供，明确只修改哪些部分。'],['检查结果','对照本轮要求检查输出；不符合的部分具体指出，再继续调整。']]},
 {id:'format',title:'AI 总是不按格式交付？把格式要求写成一份“输出合同”',cover:'',material:'form',summary:'先定字段和顺序，用一条商品资料检查输出格式。',topic:'文字创作',views:26,sections:[['明确交付格式','列出必须包含的字段、顺序和长度，准备一段简短示例。'],['检查第一份结果','先检查一份结果是否遵守格式，再继续处理同类内容。']]},
 {id:'facts',title:'长资料交给 AI 后总会漏重点？先做“事实清单”，再让它压缩',cover:'',material:'facts',summary:'把已经给出的参数和仍待确认的信息分开，再写摘要。',topic:'文字创作',views:13,sections:[['提取事实','先列出关键结论、数字、限制和来源位置，不急着写摘要。'],['核对再压缩','核对清单后再生成摘要，保留影响结论的重要条件。']]},
 {id:'variable',title:'AI 生图总像抽卡？用单变量测试找到稳定结果',cover:'cup',topic:'影像处理',views:26,sections:[['保留对照','先保存一张基准结果及其生成条件。'],['一次只改一个条件','固定其他条件，只改变光线、构图或提示词中的一个因素，对比效果。']]},
 {id:'restore',title:'旧照片修复：从判断破损到复查',cover:'restore',topic:'影像处理',views:32,sections:[]},
 {id:'product',title:'产品背景与光线的搭配',cover:'perfume',topic:'视觉设计',views:20,sections:[]},
];
const workCategories=mobileContentCategories;
const desktopCategories=contentCategories;
export function CommunityLanding({state,go,initialTab,desktop=false}:{state:string;go:Go;initialTab?:string;desktop?:boolean}){
 const db=useB();
 const categoriesRef=useRef<HTMLElement>(null);

 const [tab]=useState(desktop?initialTab||'works':initialTab||communityTab(typeof window==='undefined'?'':location.search));
 const [category,setCategory]=useState(store.getItem(desktop?'cl-pc-work-category':'cl-work-category')||'全部');
 const [filter,setFilter]=useState(store.getItem('cl-work-type')||'全部');
 const [topic,setTopic]=useState(store.getItem('cl-topic')||'全部');
 const [circle,setCircle]=useState(store.getItem('cl-circle')||'全部');
 const [sort,setSort]=useState(desktop?(store.getItem('cp-community-sort')||'推荐'):'最新');
 const [menu,setMenu]=useState(false),[recovered,setRecovered]=useState(false),[more,setMore]=useState(false);
 const key=tab+':'+(tab==='works'?filter+':'+category:tab==='talk'?circle+':'+sort:topic);
 useEffect(()=>{const y=Number(store.getItem('cl-scroll:'+key)||0);requestAnimationFrame(()=>window.scrollTo(0,y));},[key]);
 useEffect(()=>{if(!menu)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[menu]);
 useEffect(()=>{if(desktop||tab!=='works')return;const nav=categoriesRef.current;const selected=nav?.querySelector<HTMLElement>('[aria-pressed=true]');if(nav&&selected){const left=selected.offsetLeft-nav.offsetLeft;nav.scrollTo({left:Math.max(0,left-(nav.clientWidth-selected.offsetWidth)/2),behavior:'smooth'});}},[category,desktop,tab]);
 const chooseCategory=(value:string)=>{setCategory(value);store.setItem(desktop?'cl-pc-work-category':'cl-work-category',value);setMenu(false)};
 const open=(target:string)=>{store.setItem('cl-tab',tab);store.setItem('cl-scroll:'+key,String(window.scrollY));go(target)};
 const choose=(value:string)=>{if(tab==='works'){setFilter(value);store.setItem('cl-work-type',value)}else{setTopic(value);store.setItem('cl-topic',value)}setMenu(false)};
 const visible=(kind:string,id:string)=>(!db.records.find(r=>r.id===kind+'-'+(id==='restore'?'1':id))||db.records.find(r=>r.id===kind+'-'+(id==='restore'?'1':id))?.publicStatus==='公开');
 let closed:string[]=[];try{closed=(JSON.parse(store.getItem('bp-op-circles')||'[]') as {id:string;status:string}[]).filter(c=>c.status==='已关闭').map(c=>c.id.replace('ci-',''));}catch{/* retain local examples */}
 const circles=sampleCircles.filter(c=>!closed.includes(c.id));
 const postRows=publicPostRows(db.records).filter(p=>(circle==='全部'||p.circle===circle)&&(sort==='最新'||p.recommended)).sort((a,b)=>sort==='最新'?postDateOrder(b.date)-postDateOrder(a.date):0);
 const workRows=publicWorkRows(db.records,communityWorkSamples.map(w=>({...w,target:'work?item='+w.id+(w.id==='letter'?'&state=text':'')}))).filter(w=>{
  const id=new URLSearchParams(w.target?.split('?')[1]||'').get('id')||'work-'+w.id;
  const record=db.records.find(r=>r.id===id);
  return !record?.samplePlaceholder&&(desktop||filter==='全部'||w.type===filter)&&
    (category==='全部'||normalizeContentCategory(record?.category||sampleWorkCategories[w.id]||'')===normalizeContentCategory(category));
 });
 const availableTutorials=publicTutorialRows(db.records,communityTutorials);
 const tutorialRows=availableTutorials.filter(t=>topic==='全部'||t.topic===topic);
 const empty=state==='empty'&&!recovered||(tab==='works'?workRows:tab==='talk'?postRows:tutorialRows).length===0;
 const publish=()=>{store.removeItem('cp-circle');store.setItem('cp-post-kind','post');if(store.getItem('cp-auth')!=='1'){store.setItem('cp-return','post-publish');open('login')}else open('post-publish')};
 return <section className="cl-community" aria-label={desktop?(tab==='works'?'AIGC作品':tab==='talk'?'交流':'教程'):'社区内容'}>
  <div className="cl-secondary-row">
   <nav ref={categoriesRef} className="cl-secondary-options" aria-label={tab==='works'?'作品分类':tab==='talk'?'圈子选择':'教程分类'}>
    {(tab==='works'?(desktop?desktopCategories:workCategories):tab==='talk'?['全部',...circles.map(c=>c.name)]:['全部',...new Set(availableTutorials.map(t=>t.topic))]).map(value=><button key={value} aria-pressed={(tab==='works'?category:tab==='talk'?circle:topic)===value} onClick={()=>{if(tab==='works'){chooseCategory(value)}else if(tab==='talk'){setCircle(value);store.setItem('cl-circle',value)}else choose(value)}}>{value}</button>)}
   </nav>
   {tab==='works'&&!desktop&&<div className="cl-filter"><button className="cl-filter-trigger" aria-label="筛选作品" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Icon name="filter-3"/>{filter!=='全部'&&<span>{filter}</span>}</button>{menu&&<><button className="cl-menu-dismiss" aria-label="关闭筛选" onClick={()=>setMenu(false)}/><div className="cl-filter-menu"><fieldset aria-label="内容类型"><legend>内容类型</legend><div className="cl-filter-options">{['全部','图片','视频','文字'].map(t=><button key={t} aria-pressed={filter===t} onClick={()=>choose(t)}>{t}</button>)}</div></fieldset><fieldset aria-label="作品分类"><legend>作品分类</legend><div className="cl-filter-options">{workCategories.map(value=><button key={value} aria-pressed={category===value} onClick={()=>chooseCategory(value)}>{value}</button>)}</div></fieldset></div></>}</div>}
   {tab==='talk'&&<button className="cl-find-circle" onClick={()=>open('circles')}>找圈子<Icon name="arrow-right-s"/></button>}
  </div>
  {tab==='talk'&&desktop&&<div className="cl-talk-actions">{desktop&&['推荐','最新'].map(s=><button key={s} aria-pressed={sort===s} onClick={()=>{setSort(s);store.setItem('cp-community-sort',s)}}>{s}</button>)}<button className="cl-compose" aria-label="发布帖子" onClick={publish}><Icon name="edit"/>发帖</button></div>}
  {state==='loading'?<div className="cl-loading" aria-label="正在加载">{[0,1,2,3].map(i=><div key={i}/>)}</div>:state==='error'&&!recovered?<div className="cl-empty"><h2>暂时加载失败</h2><button onClick={()=>setRecovered(true)}>重试</button></div>:empty?<div className="cl-empty"><h2>暂无{tab==='works'?'作品':tab==='talk'?'帖子':'教程'}</h2><button onClick={()=>{setRecovered(true);choose('全部');setCategory('全部');store.setItem('cl-work-category','全部');setCircle('全部');store.setItem('cl-circle','全部')}}>查看全部</button></div>:tab==='works'?<WorkFeed items={workRows} go={open}/>:tab==='talk'?<div className="cl-posts">{postRows.map(p=><article className="cl-post" key={p.id}><button className="cl-author" aria-label={'查看作者：'+p.author} onClick={()=>open('author?name='+encodeURIComponent(p.author))}><AuthorPortrait name={p.author} photo={publicAuthorPhoto(p.author,db.records)}/><span><strong>{p.author}</strong><small>{p.date}</small></span></button><button className="cl-post-copy" onClick={()=>open(postTarget(p.id))}><p>{p.title}</p><span>{p.summary}</span></button>{p.image&&<button className="cl-post-media" onClick={()=>open(postTarget(p.id))} aria-label={'查看帖子：'+p.title}><img src={pic(p.image)} alt={p.title}/></button>}{p.reference&&(visible('work',new URLSearchParams(p.reference.split('?')[1]).get('item')||'restore')?<button className="cl-reference" onClick={()=>open(p.reference!)}><img src={pic(p.image)} alt=""/><span><small>关联作品</small>{p.id==='restore'?'旧照修复练习':'一瓶夏日晴光'}</span><Icon name="arrow-right-s"/></button>:<p className="cl-reference">关联作品暂不可访问</p>)}{p.circle&&<div className="cl-post-context"><button className="cl-circle-label" onClick={()=>open(circleTarget(sampleCircles.find(c=>c.name===p.circle)?.id||'image'))}>{p.circle}</button></div>}<ActionBar kind="post" target={postTarget(p.id)} title={p.title} go={open} onComment={()=>open(postTarget(p.id)+'&discussion=1')}/></article>)}</div>:<div className="cl-tutorial-list">{tutorialRows.map(t=><button className="cl-tutorial" key={t.id} onClick={()=>open(t.target||'tutorial?item='+t.id)}><TutorialMaterial className="cl-tutorial-cover" kind={t.material} cover={t.cover} compact/><span><strong>{t.title}</strong><small><em>{t.topic}</em>{t.target?.startsWith('tutorial?id=')&&t.author&&' · '+t.author}{t.views>0&&' · '+t.views+' 次浏览'}</small>{t.summary&&<small className="cl-tutorial-summary">{t.summary}</small>}</span><Icon name="arrow-right-s"/></button>)}</div>}
  {state==='more-error'&&!more&&!empty&&<div className="cl-empty"><p>后续内容加载失败</p><button onClick={()=>setMore(true)}>重试加载</button></div>}
 </section>;
}
