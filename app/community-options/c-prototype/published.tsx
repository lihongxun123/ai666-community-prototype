'use client';
/* oxlint-disable next/no-html-link-for-pages, next/no-img-element -- Local prototype routes and media. */
import {PostCirclePanel} from './circle-pages';
import {prototypeStore} from './storage';
import {hiddenPublicTarget} from './content-visibility';
import {WorkDetailsExtras,workCreationInfo,WorkMedia,WorkReferences} from './work-details-extras';
import {AppCaseContent} from './app-case';
import {AppRelatedTopics} from './app-related';
import {DesktopAppDetail} from './app-desktop';
import {DesktopContinuation,appEntryState} from './desktop-continuation';
import {TutorialDesktopDetail,type TutorialDetailContent} from './tutorial-desktop';
import {AppIntroduction} from './app-introduction';
import {useState,type ReactNode} from 'react';
import {useB,type Kind} from '../b-prototype/store';
import {recordGrowthAction} from './newcomer-actions';
import {ActionBar,Comments,PCWorkLayout,WorkAuthor,PostImageGallery} from './reading';
import {interactionTarget,openComments} from './content-actions';
import {isRestorationPublished,RestorationContinuation,restorationTutorialId,restorationWorkId} from './photo-restoration';
import {RestorationComparison} from './restoration-comparison';
import {TutorialChapterNav} from './tutorial-chapter-nav';
import {ContentBlockPreview,MediaPreview} from '../b-prototype/content-media';
export function publishedContentTarget(ref:{kind:Kind;id:string}){
 if(ref.kind==='resource')return ref.id==='resource-1'?'app?item=restore':null;
 return ref.kind+'?id='+encodeURIComponent(ref.id);
}
export function PublishedBoundary({page,state,children,go}:{page:string;state:string;children:ReactNode;go:(s:string)=>void}){
 const db=useB();
 const q=new URLSearchParams(typeof location==='undefined'?'':location.search);
 if(q.has('owned'))return children;
 const match:Record<string,Kind>={tutorial:'tutorial',work:'work',post:'post',app:'app'};
 const editorialKey=q.get('item')?.replace(/^sample-/, '')||state.replace(/^app-/, '');
 const editorialId=page==='app'&&['suite','weekly','storyboard'].includes(editorialKey)?'app-'+editorialKey:undefined;
 const kind=match[page],mapped=kind==='work'&&q.get('item')&&q.get('item')!=='restore'?'work-'+q.get('item'):kind+'-1',r=db.records.find(r=>r.id===(q.get('id')||editorialId||mapped));
 const sample=Boolean(editorialId)&&!['removed','error','loading'].includes(state)||q.has('id')&&!['removed','error','loading'].includes(state)||['normal','video','text','guest'].includes(state)&&(q.has('id')||kind==='work'||!q.has('item')||q.get('item')===(kind==='app'?'copy':'restore'));
 if(!kind||!sample)return children;
 const restorationTutorial=kind==='tutorial'&&(q.get('id')||mapped)===restorationTutorialId;
 const restorationWork=kind==='work'&&(q.get('id')||mapped)===restorationWorkId;
 const unavailable=()=>(
  <div className="cp-state">
   <h2>{restorationTutorial?'教程暂不可访问':restorationWork?'作品暂不可访问':'内容暂不可访问'}</h2>
   <button className="cp-button" onClick={()=>go(restorationTutorial?'tutorials':restorationWork?'aigc':'home')}>
    {restorationTutorial?'浏览其他教程':restorationWork?'浏览其他作品':'返回首页'}
   </button>
  </div>
 );
 if(!r||r.kind!==kind)return q.has('id')?unavailable():children;
 if(r.publicStatus!=='公开'||!r.public||hiddenPublicTarget(publishedContentTarget(r)||''))return unavailable();
 if(kind!=='app'&&!restorationTutorial&&!(kind==='tutorial'&&q.get('device')==='pc')&&r.publishedRevision<=1&&!q.has('id')&&!(kind==='resource'&&r.runtime==='暂停'))return children;
 const d=r.public;
 const tutorialContinuation=restorationTutorial?<RestorationContinuation
  from="tutorial"
  available={isRestorationPublished(db.records,'work')}
  go={go}
 />:undefined;
 const tutorialPreparation=restorationTutorial&&(d.conditions||d.tutorialLimitations)?(
  <dl className="restoration-preparation" aria-label="学习准备">
   {d.conditions&&<div><dt>准备材料</dt><dd>{d.conditions}</dd></div>}
   {d.tutorialLimitations&&<div><dt>适用范围</dt><dd>{d.tutorialLimitations}</dd></div>}
  </dl>
 ):undefined;
 const tutorialRefs=restorationTutorial?d.refs.filter(id=>id!==restorationWorkId):d.refs;
 const relatedLink=(id:string)=>{
  const ref=db.records.find(x=>x.id===id),target=ref?publishedContentTarget(ref):null;
  if(ref?.publicStatus!=='公开'||!ref.public||!target||hiddenPublicTarget(target))return null;
  const title=ref.kind==='resource'?'照片修复 · AI 应用':ref.public.title;
  return <button key={id} type="button" className="reading-jump" aria-label={'打开'+title} onClick={()=>go(target)}>{kind==='app'&&ref.public.cover&&<img src={publicMediaSource(ref.public.cover)} alt=""/>}<span><strong>{title}</strong><small>{ref.public.summary}</small></span></button>;
 };
 if(kind==='app'){
  const relatedTutorials=d.refs.map(relatedLink).filter(Boolean);
  const appBody=d.body.filter(block=>!['附件','attachment'].includes(String(block.type)));
  const copyAppCover=r.id==='app-1'&&d.cover&&!d.appCase?<img className="cp-app-detail-cover cp-copy-app-cover" src={publicMediaSource(d.cover)} alt={d.title}/>:null;
  const pc=state==='pc'||d.device!=='手机与电脑',paused=state==='paused'||r.runtime!=='可用',item=r.id==='app-1'?'copy':r.id;
  const entry=appEntryState({destination:d.entry,paused,mobile:!pc,device:q.get('device')==='pc'?'pc':'mobile'});
  const connected=Boolean(entry.href),open=()=>{if(entry.status==='available')window.location.assign(entry.href)};
  const example=d.appCase?<AppCaseContent value={d.appCase} sourceCover={r.id==='app-selling'&&d.cover?publicMediaSource(d.cover):undefined}/>:undefined;
  if(q.get('device')==='pc')return <DesktopAppDetail title={d.title} category={r.category} summary={d.summary} item={item} caseContent={example} related={<AppRelatedTopics ids={d.topicRefs||[]} go={go}/>} cover={d.cover||'writing'} input={d.inputs} output={d.outputs} provider={d.appCase?"MakeNow":"多元拾光"} destination={d.entry} unavailable={!connected?'暂未开放使用':paused?'暂不可用':undefined} onUse={open} go={go} body={<>{copyAppCover}{appBody.map(b=><ContentBlockPreview key={b.id} block={b} consumer/>)}{relatedTutorials.length>0&&<section className="ad-related"><h2>相关教程</h2>{relatedTutorials}</section>}</>}/>;
  return <article className="cp-app-detail">
    <div className="cp-app-detail-heading"><h2>{d.title}</h2>{r.category&&<span className="cp-app-task" aria-label="应用分类">{r.category}</span>}
      {['missing','paused'].includes(entry.status)&&<p className="cp-app-availability" role="status">{entry.status==='missing'?'二期预览 · 暂未开放使用':'应用已暂停使用，介绍与讨论仍可查看。'}</p>}
      <p>{d.summary}</p>
    </div>
    {example|| (r.id==='app-1'?copyAppCover:<img className="cp-app-detail-cover" src={publicMediaSource(d.cover||'writing')} alt={d.title}/>)}

    {['available','desktop'].includes(entry.status)&&<>
      <div className="cp-app-dock" aria-label="应用操作">
        {entry.status==='desktop'?<DesktopContinuation item={item} id={r.id}/>:<button className="cp-button" onClick={open}>在 MakeNow 中使用</button>}
      </div>
      <p className="cp-app-account-note">在 MakeNow 中准备材料并使用应用。</p>
    </>}

    <section className="cp-app-published-body">{appBody.map(b=><ContentBlockPreview key={b.id} block={b} consumer/>)}{d.refs.map(relatedLink)}</section>
    <AppIntroduction input={d.inputs} output={d.outputs} provider="多元拾光"/><AppRelatedTopics ids={d.topicRefs||[]} go={go}/>
    <ActionBar kind={kind} go={go}/><Comments kind={kind} go={go}/>
  </article>;
 }

 if(kind==='tutorial'&&q.get('device')==='pc'){
  const content:TutorialDetailContent={title:d.title,topic:r.category||d.source||'创作教程',author:d.author,summary:d.summary,cover:d.cover,sections:[],target:restorationTutorial?interactionTarget():'tutorial?id='+r.id,commentId:r.id,conditions:restorationTutorial?undefined:d.conditions,overviewExtra:tutorialPreparation};
  const before:ReactNode[]=[];
  for(const block of d.body){
   if(block.type==='标题'&&block.text.trim())content.sections.push([block.text.trim(),[]]);
   else {const nodes=content.sections.length?content.sections[content.sections.length-1][1] as ReactNode[]:before;nodes.push(<ContentBlockPreview key={block.id} block={block} consumer/>)}
  }
  content.intro=before;
  const related=tutorialRefs.map(relatedLink).filter(Boolean);
  content.related=<>{tutorialContinuation}{related.length>0&&<section className="reading-related"><h3>相关内容</h3>{related}</section>}</>;
  return <TutorialDesktopDetail id={r.id} published={content} go={go}/>;
 }

 if(kind==='post'){
  const desktop=q.get('device')==='pc',target='post?id='+encodeURIComponent(r.id),circleName=({'摄影创作':'影像练习圈','电商视觉':'视觉创作圈'} as Record<string,string>)[r.circle||'']||r.circle||'';
  const actions=<ActionBar kind={r.id} target={target} title={d.title} go={go} onComment={()=>document.querySelector('.pd-comments')?.scrollIntoView({behavior:'smooth',block:'start'})}/>;
  const media=d.body.filter(b=>b.type==='图片').map(b=>publicMediaSource(b.text));
  const content=<><header className="reading-post-heading">{!desktop&&<WorkAuthor name={d.author||'创作者'} account={r.authorId} date={r.firstPublishedAt} go={go}/>}<h2 className="reading-title">{d.title}</h2></header><div className="reading-prose">{d.body.filter(b=>b.type!=='图片').map(b=><ContentBlockPreview key={b.id} block={b} consumer/>)}</div>{media.length>0&&<PostImageGallery images={media} title={d.title}/>}<div className="reading-post-meta"><time>{r.firstPublishedAt}</time>{r.circle&&<span>来自 · {circleName}</span>}</div>{d.refs.map(relatedLink)}{!desktop&&actions}<div className="pd-comments"><Comments kind={r.id} target={target} go={go} inline={desktop}/></div></>;
  return desktop?<div className="pd-layout"><div className="pd-content">{content}</div><aside className="pd-sidebar"><section className="pd-author"><WorkAuthor name={d.author||'创作者'} account={r.authorId} date={r.firstPublishedAt} go={go}/></section>{actions}<PostCirclePanel circleName={circleName} circleId={r.circleId} go={go}/></aside></div>:<article className="reading-page">{content}</article>;
 }
 if(kind==='work'&&r.adminWork)return <ManagedWorkContent
  work={r.adminWork}
  go={go}
  desktop={q.get('device')==='pc'}
  continuation={restorationWork?<RestorationContinuation from="work" available={isRestorationPublished(db.records,'tutorial')} go={go}/>:undefined}
 />;
 if(kind==='work'&&q.get('device')==='pc')return <PCWorkLayout media={/\.(png|jpe?g|webp|gif)(\?|$)/i.test(d.core)?<WorkMedia image={d.core} title={d.title}/>:<MediaPreview consumer value={r.id==='work-sea'?'/home-prototype/sea-sample.mp4':d.core}/>} info={<><h2 className="reading-title">{d.title}</h2><WorkAuthor name={d.author||'创作者'} account={r.authorId} date={r.firstPublishedAt} go={go}/><ActionBar kind="work" go={go} onComment={()=>document.querySelector('.pc-work-discussion')?.scrollIntoView({behavior:'smooth'})}/><p className="reading-prose">{d.summary}</p>{workCreationInfo[r.id==='work-1'?'restore':r.id.replace(/^work-/, '')]?<WorkDetailsExtras item={r.id==='work-1'?'restore':r.id.replace(/^work-/, '')} state={state} description={d.summary} go={go}/>:<section className="wd-generation"><h3>提示词</h3><p>提示词暂不可用</p></section>}{d.refs.map(relatedLink)}</>} discussion={<Comments inline kind={r.id} go={go}/>}/>;
 const sections=kind==='tutorial'?d.body.flatMap((block,index)=>block.type==='标题'&&block.text.trim()?[{id:'published-step-'+index,title:block.text.trim()}]:[]):[];
 return <div className="reading-page published-reading-page">
  <article>
   <div className="published-reading-heading">
    {d.source&&<span className="reading-tag">{d.source}</span>}
    <h2 className="reading-title">{d.title}</h2>
    {d.author&&<p className="reading-muted">{d.author}</p>}
    {d.summary&&<p className="reading-lead">{d.summary}</p>}
   </div>
   {kind!=='work'&&d.cover&&<img className="reading-picture" src={publicMediaSource(d.cover)} alt={d.title}/>}
   {tutorialPreparation}
   <TutorialChapterNav chapters={sections}/>
   {kind!=='work'&&<div className="reading-prose published-reading-body">{d.body.map((block,index)=><div key={block.id} id={block.type==='标题'?'published-step-'+index:undefined} className={block.type==='标题'?'published-reading-section':undefined}><ContentBlockPreview block={block} consumer/></div>)}</div>}
   {kind==='work'&&<div className="published-reading-media"><MediaPreview consumer value={r.id==='work-sea'?'/home-prototype/sea-sample.mp4':d.core}/></div>}
   {!restorationTutorial&&d.conditions&&<p className="published-reading-conditions">{d.conditions}</p>}
   {tutorialContinuation}
   {tutorialRefs.length>0&&<section className="reading-related"><h3>相关内容</h3>{tutorialRefs.map(relatedLink)}</section>}
  </article>
  <ActionBar kind={kind} go={go}/><Comments kind={restorationTutorial?r.id:kind} go={go}/>
 </div>;
}






function publicMediaSource(value:string){return (value.startsWith('/')||/^(data:|blob:|https?:)/.test(value))?value:'/home-prototype/'+value+'.png'}
function ManagedWorkContent({work,go,desktop,continuation}:{work:import('../b-prototype/work-management').Work;go:(s:string)=>void;desktop:boolean;continuation?:ReactNode}){
 const [copied,setCopied]=useState(false);
 const media=work.mediaType==='文本'?<div className="reading-prose" style={{whiteSpace:'pre-wrap'}}>{work.textBody}</div>:work.mediaType==='视频'?<MediaPreview consumer value={work.video||''}/>:<WorkMedia image={work.images[0]} images={work.images} title={work.title}/>;
 const info=<><h2 className="reading-title">{work.title}</h2><WorkAuthor name={work.author} account={work.authorId} date={work.publicAt||work.created} go={go}/><ActionBar kind={work.id} counts={work.metrics} go={go} onComment={desktop?()=>document.querySelector('.pc-work-discussion')?.scrollIntoView({behavior:'smooth',block:'start'}):openComments}/><p className="reading-prose">{work.summary}</p><section className="wd-generation"><h3>提示词</h3><p style={{whiteSpace:'pre-wrap'}}>{work.prompt}</p><button onClick={async()=>{try{await navigator.clipboard.writeText(work.prompt);recordGrowthAction('prompt.copy',work.id);setCopied(true)}catch{setCopied(false)}}}>{copied?'已复制':'复制提示词'}</button>{work.generation&&<p>{[work.generation.model,work.generation.ratio,work.generation.resolution,work.generation.duration].filter(Boolean).join(' · ')}</p>}<WorkReferences references={(work.references||[]).map((url,i)=>({url,name:'参考素材 '+(i+1),reusable:true}))}/><button className="cp-button" onClick={()=>{prototypeStore.setItem('cp-light-create-draft',JSON.stringify({type:work.mediaType==='文本'?'text':work.mediaType==='视频'?'video':'image',prompt:work.prompt,ratio:work.generation?.ratio||'1:1',references:(work.references||[]).map((url,i)=>({url,name:'参考素材 '+(i+1)}))}));go('create')}}>一键同款</button></section>{continuation}</>;
 const example=work.id===restorationWorkId&&work.images[0]==='/home-prototype/restore.png'
  ? <RestorationComparison source={work.images[0]}>{media}</RestorationComparison>
  : media;
 const comments=<Comments inline={desktop} kind={work.id} go={go}/>;
 return desktop?<PCWorkLayout media={example} info={info} discussion={comments}/>:<article className="reading-page">{example}{info}{comments}</article>;
}
