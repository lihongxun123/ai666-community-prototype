'use client';
import {readAigcModels} from '../b-prototype/aigc-model';
import {GenerationDownload,GenerationPreview} from './generation-preview';
import {taskOutput,generationDraft,generationReady,reusableReference} from './generation-output';
import {writeGenerationTask,generationDemoNotice,acceptsGenerationVideo,generationCapabilities,generationModel,generationMode,generationModes as config,supportedValue,useGenerationModels,type GenerationMode as Mode,type GenerationTaskParameters} from './generation-model';
import {saveMemberReturnMedia,restoreMemberReturnMedia,rememberTaskImages,taskImages} from './member-return-media';
import {membershipDestination} from '../membership/page-content';
import {readPublishedEventConfigs} from '../b-prototype/retained-event-config';
import {MediaPreview} from './media-preview';
/* eslint-disable next/no-img-element -- Local prototype assets. */
import {useEffect,useRef,useState} from 'react';
import {ParameterMenu} from './parameter-menu';
import {TransientFeedback} from './transient-feedback';
import {prototypeStore as store,pointBalance,currentTarget,type PrototypeTask} from './storage';
import {readCActivities} from './retained-activities';
import './pc-generation.css';
type VideoTask=PrototypeTask & GenerationTaskParameters;
type ReferenceVideo={url:string;name:string;size?:number};
const asset='/home-prototype/';
export function PcGeneration({state,rows,go,resultOnly=false}:{state:string;rows:PrototypeTask[];go:(target:string)=>void;resultOnly?:boolean}){
 const handoffReview=typeof window!=='undefined'&&['result-image','result-video','result-text'].includes(new URLSearchParams(window.location.search).get('handoffReview')||'')&&window.parent!==window;
 const [handoffStage,setHandoffStage]=useState('source');
 const [handoffCanvas,setHandoffCanvas]=useState(false);
 const missingHandoffPrompt=handoffReview&&new URLSearchParams(window.location.search).get('missingPrompt')==='1';
 useEffect(()=>{if(!handoffReview)return;const receive=(event:MessageEvent)=>{if(event.origin!==window.location.origin||event.source!==window.parent||event.data?.type!=='result-handoff-state')return;setHandoffStage(event.data.stage);setHandoffCanvas(!!event.data.hasCanvas);};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);},[handoffReview]);
 const sendHandoff=(action:string)=>{
    if(!preview||!taskOutput(preview))return;
    const {image,video,text}=generationDraft(preview);
    window.parent.postMessage({type:'result-handoff-action',action,prompt:missingHandoffPrompt?'':preview.input||'',image,video,text},window.location.origin);
 };
 const reviewOverlay=typeof window==='undefined'?'':new URLSearchParams(window.location.search).get('reviewOverlay')||'';
 const videoReview=['aigc-video-quality','aigc-video-duration','aigc-reference-video'].includes(reviewOverlay);
 const route=new URLSearchParams(typeof window==='undefined'?'':window.location.search);
 const requestedId=route.get('task');
 const reviewResult=route.get('embed')==='1'||['normal','result-image','result-video','result-text'].includes(route.get('state')||'');
 const requested=rows.find(r=>r.id===requestedId);
 const saved=()=>{try{return JSON.parse(store.getItem('cp-light-create-draft')||'{}');}catch{return {};}};
 const [mode,setMode]=useState<Mode>(()=>videoReview?'video':reviewOverlay?'image':state==='create-image'?'image':state==='create-video'?'video':state==='create-text'?'text':generationMode(requested?.item?.replace('light-','')||saved().type));
 const [prompt,setPrompt]=useState(()=>reviewOverlay==='aigc-insufficient'?'海边日落，浪花映着暖金色的光':requested?.input||saved().prompt||'');
 const [quality,setQuality]=useState(()=>videoReview?'720p':(requested as VideoTask)?.resolution||saved().quality||'720p');
 const [duration,setDuration]=useState(()=>videoReview?'5秒':(requested as VideoTask)?.duration||saved().duration||'5秒');
 const [referenceVideo,setReferenceVideo]=useState<ReferenceVideo|null>(()=>reviewOverlay==='aigc-reference-video'?{url:'/home-prototype/sea-sample.mp4',name:'海岸参考视频.mp4'}:null);
 const [historyMedia,setHistoryMedia]=useState<{items:string[];index:number}|null>(null);
 const [imagePreview,setImagePreview]=useState<number|null>(reviewOverlay==='aigc-reference-image'?0:null);
 const [videoPreview,setVideoPreview]=useState(reviewOverlay==='aigc-reference-video');
 const referenceVideos=useRef<Record<string,ReferenceVideo>>({});
 const chooseReferenceVideo=(file?:File)=>{
  if(!file)return;
  if(!acceptsGenerationVideo(file,capabilities)){setNotice('请选择模型支持的参考视频，大小不超过 '+capabilities.maxVideoMb+' MB。');return;}
  const url=URL.createObjectURL(file);urls.current.push(url);setReferenceVideo({url,name:file.name,size:file.size});setNotice('');
 };
 const [ratio,setRatio]=useState(()=>requested?.ratio||saved().ratio||'16:9');
 const [model,setModel]=useState<string>(()=>{
  const entry=saved();
  const code=(requested as VideoTask)?.modelCode||(entry.type===mode&&(entry.modelCode||entry.templateModel));
  return code?'code:'+code:requested?.model||(entry.type===mode?entry.model||'':'');
 });
 const [refs,setRefs]=useState<string[]>(()=> reviewOverlay==='aigc-reference-image'?[asset+'sea.png',asset+'portrait.png']:(saved().references||[]).map((r:{url:string})=>r.url).filter(reusableReference));
 const [activity,setActivity]=useState(()=>store.getItem('cp-activity-code')||'');
 const [preview,setPreview]=useState<PrototypeTask|null>(()=>resultOnly?(requested&&generationReady(requested)?requested:requestedId||!reviewResult?null:rows.find(r=>r.id?.startsWith('sample-light-')&&generationReady(r)&&r.item==='light-'+(state==='result-text'?'text':state==='result-video'?'video':'image'))||null):null);
 const [notice,setNotice]=useState(()=>!resultOnly&&store.getItem('cp-pc-reference-missing')==='1'?'原参考素材不可用，请重新选择参考图后继续调整。':'');
 const [closed,setClosed]=useState(false);
 const [submitted,setSubmitted]=useState(false);
 const feed=useRef<HTMLDivElement>(null),input=useRef<HTMLTextAreaElement>(null),close=useRef<HTMLButtonElement>(null);
 const urls=useRef<string[]>([]),timers=useRef<ReturnType<typeof setTimeout>[]>([]);
 const references=useRef<Record<string,string[]>>({});
 const savingReturn=useRef(false);
 useEffect(()=>{
   if(resultOnly)return;
   let active=true;
   restoreMemberReturnMedia((images,video)=>{
     if(!active)return false;
     const restored=images.map(image=>image.url);
     urls.current.push(...[...restored,...(video?[video.url]:[])].filter(url=>url.startsWith('blob:')));
     setRefs(restored);setReferenceVideo(video?{url:video.url,name:video.name||'参考视频'}:null);
     return true;
   }).catch(()=>{if(active)setNotice('原参考素材暂时不可用，可重新选择后继续。');});
   return ()=>{active=false;};
 },[resultOnly]);
 const openMembership=async()=>{
   if(savingReturn.current||quote===null)return;
   savingReturn.current=true;
   try{await saveMemberReturnMedia(refs.map(url=>({url})),referenceVideo);go(membershipDestination('generate',currentTarget(),quote));}
   catch{setNotice('参考素材还没有保存，请保留此页并重试。');}
   finally{savingReturn.current=false;}
 };
 const cfg=config[mode];
 const models=useGenerationModels();
 const choice=generationModel(models,mode,model);
 useEffect(()=>{if(choice.model&&model!=='code:'+choice.model.code)setModel('code:'+choice.model.code);},[choice.model?.code,model]);
 const capabilities=generationCapabilities(choice.model,mode);
 const quote=capabilities.quote;
 const ratioValue=supportedValue(ratio,capabilities.ratios);
 const qualityValue=supportedValue(quality,capabilities.resolutions);
 const durationValue=supportedValue(duration,capabilities.durations);
 const modelNotice=choice.issue||(quote===null?'当前模型的积分报价暂不可用。':'');
 const insufficient=quote!==null&&(state==='insufficient'||reviewOverlay==='aigc-insufficient'||pointBalance()<quote);
 const materialIssue=mode==='text'||!choice.model?'':refs.length>capabilities.maxImages
  ? (capabilities.maxImages?'请保留最多 '+capabilities.maxImages+' 张参考图。':'当前模型不支持参考图，请移除参考图或选择其他模型。')
  : referenceVideo&&(!capabilities.acceptsVideo||referenceVideo.size!==undefined&&referenceVideo.size>capabilities.maxVideoMb*1024*1024)?'当前模型不支持此参考视频，请移除或更换。':'';
 const activities=readCActivities().filter(a=>{const p=readPublishedEventConfigs().find(c=>c.code===a.code)?.extra_config.publish_config;return a.status==='进行中'&&!a.locked&&a.publishKind==='work'&&a.tasks.some(t=>t.action?.includes('发布'))&&(!p?.content_types.length||p.content_types.includes(mode==='image'?2:mode==='video'?3:4));});
 const showFixtures=Boolean(reviewOverlay)||['running','failure','failed','completed'].includes(state)||Boolean(requestedId?.startsWith('sample-light-'));
 const selectedFixture=state==='running'?'running':state==='failed'||state==='failure'?'failed':state==='completed'?'completed':'';
 const stream=rows.filter(task=>{
  if(task.id===requestedId)return true;
  if(task.id?.startsWith('sample-light-'))return showFixtures&&(selectedFixture?task.status===selectedFixture:task.item==='light-'+mode);
  return task.item==='light-'+mode;
 }).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));
 useEffect(()=>()=>{urls.current.forEach(u=>URL.revokeObjectURL(u));timers.current.forEach(clearTimeout);},[]);
 useEffect(()=>{if(resultOnly)return;store.setItem('cp-light-create-draft',JSON.stringify({type:mode,prompt,model:choice.model?.name||model,modelCode:choice.model?.code||choice.previous||undefined,ratio:ratioValue||ratio,quality:qualityValue||quality,duration:durationValue||duration,references:refs.filter(reusableReference).map(url=>({url}))}));},[mode,prompt,model,choice.model?.name,choice.model?.code,choice.previous,ratio,quality,duration,ratioValue,qualityValue,durationValue,refs,resultOnly]);
 useEffect(()=>{const target=requested?feed.current?.querySelector<HTMLElement>('[data-task="'+requested.id+'"]'):null;feed.current?.scrollTo({top:target?target.offsetTop-80:feed.current.scrollHeight});},[mode,rows.length,submitted]);
 useEffect(()=>{if(preview)close.current?.focus();},[preview]);
 useEffect(()=>{if(!resultOnly)store.removeItem('cp-pc-reference-missing');},[resultOnly]);
 const referenceSets=rows.flatMap(row=>row.referenceSet?[row.referenceSet]:[]).join('|');
 const [savedImages,setSavedImages]=useState<Record<string,string[]>>({});
 useEffect(()=>{
   let active=true;
   const ids=referenceSets.split('|').filter(Boolean);
   if(ids.length)void Promise.all(ids.map(async id=>[id,(await taskImages(id)).map(image=>image.url)] as const)).then(entries=>{
     if(active)setSavedImages(Object.fromEntries(entries));
   });
   return ()=>{active=false;};
 },[referenceSets]);
 const rowRefs=(r:PrototypeTask)=>references.current[r.id||'']||savedImages[r.referenceSet||'']||(['sample-light-image-complete','sample-light-video-running'].includes(r.id||'')?[asset+'sea.png']:[]);
 const restore=async(r:PrototypeTask)=>{let available=rowRefs(r);
 if(!available.length&&r.referenceSet)available=(await taskImages(r.referenceSet)).map(i=>i.url);
 if(resultOnly){if(r.referenceName&&available.length<(r.referenceCount||1)||(r as VideoTask).referenceVideoName&&!referenceVideos.current[r.id||''])store.setItem('cp-pc-reference-missing','1');['cp-activity','cp-activity-code','cp-activity-name','cp-activity-task'].forEach(k=>store.removeItem(k));if(r.activityCode){store.setItem('cp-activity','1');store.setItem('cp-activity-code',r.activityCode);store.setItem('cp-activity-name',r.activityName||'');if(r.activityTask)store.setItem('cp-activity-task',r.activityTask);}store.setItem('cp-light-create-draft',JSON.stringify({type:r.item?.replace('light-','')||'image',prompt:r.input||'',ratio:r.ratio||'16:9',quality:(r as VideoTask).resolution||'720p',duration:(r as VideoTask).duration||'5秒',model:r.model||'',modelCode:(r as VideoTask).modelCode,references:available.map(url=>({url}))}));go('create');return;}const kind=generationMode(r.item?.replace('light-',''));setMode(kind);setPrompt(r.input||'');setRatio(r.ratio||'16:9');setModel((r as VideoTask).modelCode?'code:'+(r as VideoTask).modelCode:r.model?.split(' · ')[0]||'');setRefs(available);setActivity(r.activityCode||'');store.removeItem('cp-activity-task');if(r.activityTask)store.setItem('cp-activity-task',r.activityTask);setQuality((r as VideoTask).resolution||'720p');setDuration((r as VideoTask).duration||'5秒');setReferenceVideo(referenceVideos.current[r.id||'']||null);setPreview(null);setNotice((r.referenceName&&available.length<(r.referenceCount||1)||(r as VideoTask).referenceVideoName&&!referenceVideos.current[r.id||''])?'原参考素材不可用，请重新选择参考图后继续调整。':'');input.current?.focus();};
 const publish=(r:PrototypeTask)=>{store.setItem('cp-post-kind','work');store.removeItem('cp-circle');store.setItem('cp-source','light-result');store.setItem('cp-task',JSON.stringify(r));['cp-activity','cp-activity-code','cp-activity-name','cp-activity-task'].forEach(k=>store.removeItem(k));if(r.activityCode){store.setItem('cp-activity','1');store.setItem('cp-activity-code',r.activityCode);store.setItem('cp-activity-name',r.activityName||'');if(r.activityTask)store.setItem('cp-activity-task',r.activityTask);}store.setItem('cp-result',JSON.stringify(generationDraft(r)));go('post-edit');};
 const submit=()=>{
  if(!prompt.trim()||submitted||!choice.model||quote===null||materialIssue)return;
  const latest=generationModel(readAigcModels(),mode,'code:'+choice.model.code);
  if(latest.model?.code!==choice.model.code||JSON.stringify(generationCapabilities(latest.model,mode))!==JSON.stringify(capabilities)){setNotice('模型选项或积分报价已更新，请重新确认。');return;}
  if(pointBalance()<quote){void openMembership();return;}if(store.getItem('cp-auth')!=='1'){store.setItem('cp-login-background',currentTarget());store.setItem('cp-return',currentTarget());go('login');return;}if(activity&&!activities.some(a=>a.code===activity)){setNotice('当前活动已失效或不支持此类型，请重新选择活动或取消关联。');return;}setNotice('');const r:VideoTask={id:'pc-generation-'+Date.now(),item:'light-'+mode,input:prompt,model:choice.model.name,modelCode:choice.model.code,ratio:ratioValue||undefined,resolution:qualityValue||undefined,duration:durationValue||undefined,referenceVideoName:mode==='video'?referenceVideo?.name:undefined,points:quote,status:'running',createdAt:Date.now(),referenceName:mode!=='text'&&refs.length?'参考素材':undefined,activityCode:activity||undefined,activityTask:activity?store.getItem('cp-activity-task')||undefined:undefined,activityName:activities.find(a=>a.code===activity)?.name};if(mode!=='text'){r.referenceCount=refs.length;r.referenceSet=rememberTaskImages(refs.filter(reusableReference).map(url=>({url})));}references.current[r.id!]=mode==='text'?[]:[...refs];if(mode==='video'&&referenceVideo)referenceVideos.current[r.id!]=referenceVideo;writeGenerationTask(r);setSubmitted(true);timers.current.push(setTimeout(()=>{writeGenerationTask({...r,status:'completed'});setSubmitted(false);},2200));};
 const runGeneration=()=>insufficient?void openMembership():submit();
 const generationUnavailable=!prompt.trim()||submitted||quote===null||Boolean(materialIssue);
 const switchMode=(value:string)=>{const next=(Object.keys(config) as Mode[]).find(key=>config[key].title===value);if(!next||next===mode)return;setMode(next);setModel('');setNotice('');};
 const resultView=preview&&<div className="pg-preview" role="dialog" aria-modal="true" aria-label="生成结果" onKeyDown={e=>{if(e.key==='Escape')resultOnly?go('create'):setPreview(null);}}><button ref={close} className="pg-preview-close" onClick={()=>resultOnly?go('create'):setPreview(null)} aria-label="返回生成记录"><img src={asset+'icons/close-line.svg'} alt=""/></button><div className="pg-preview-media"><GenerationPreview task={preview}/></div><aside><header><span className="pg-success">{taskOutput(preview)?'有结果可查看':'仅保存记录'}</span><h2>{config[preview.item?.replace('light-','') as Mode].title}</h2></header><section><h3>生成参数</h3><dl><dt>模型</dt><dd>{preview.model}</dd>{preview.ratio&&<><dt>比例</dt><dd>{preview.ratio}</dd></>}{((preview as VideoTask).resolution||preview.item==='light-video')&&<><dt>画质</dt><dd>{(preview as VideoTask).resolution||'未记录'}</dd></>}{preview.item==='light-video'&&<><dt>时长</dt><dd>{(preview as VideoTask).duration||'未记录'}</dd></>}<dt>积分</dt><dd>{preview.points ?? '未记录'}</dd>{preview.activityName&&<><dt>投稿活动</dt><dd>{preview.activityName}</dd></>}</dl></section><section><header><h3>提示词</h3>{!missingHandoffPrompt&&<button onClick={async()=>{try{await navigator.clipboard.writeText(preview.input||'');setNotice('提示词已复制');}catch{setNotice('请手动选择提示词复制');}}}>复制</button>}</header><p>{missingHandoffPrompt?'未记录':preview.input}</p></section>{(preview as VideoTask).referenceVideoName&&<section><h3>参考视频</h3>{referenceVideos.current[preview.id||'']?<video controls playsInline src={referenceVideos.current[preview.id||''].url}/>:<p>原参考视频不可用，请重新选择后继续调整。</p>}</section>}{preview.referenceName&&!rowRefs(preview).length&&<p role="status">原参考素材不可用，请重新选择参考图后继续调整。</p>}{rowRefs(preview).length>0&&<section><h3>参考素材</h3><div className="pg-preview-refs">{rowRefs(preview).map((u,i)=><button className="pg-history-reference" key={u} aria-label={'预览结果参考图 '+(i+1)} onClick={()=>setHistoryMedia({items:rowRefs(preview),index:i})}><img src={u} alt="参考素材"/></button>)}</div></section>}{handoffReview&&taskOutput(preview)?<div className="pg-makenow">{['connection','media'].includes(handoffStage)?<div role="alert"><p>{handoffStage==='connection'?'暂时无法连接 MakeNow':'素材未能加入画布'}，当前结果已保留。</p><button onClick={()=>sendHandoff('start')}>重试</button><button onClick={()=>sendHandoff('return')}>返回结果</button></div>:<button disabled={handoffStage==='pending'} onClick={()=>sendHandoff('start')}>{handoffStage==='pending'?'正在连接并准备素材…':handoffCanvas?'打开本次 MakeNow 画布':'前往 MakeNow 继续创作'}</button>}</div>:null}<footer><button onClick={()=>restore(preview)}>继续调整</button><button className="pg-primary" onClick={()=>publish(preview)}>{taskOutput(preview)?'发布作品':'带入作品草稿'}</button><GenerationDownload task={preview}/></footer></aside></div>;
 const historyPreview=<MediaPreview title="参考素材预览" items={(historyMedia?.items||[]).map((src,i)=>({src,name:"参考图 "+(i+1)}))} index={historyMedia?.index??null} onIndexChange={index=>setHistoryMedia(previous=>previous?{...previous,index}:null)} onClose={()=>setHistoryMedia(null)}/>;
 if(resultOnly)return <>{historyPreview}{resultView||<div className="pg-resume"><h2>暂时无法查看此结果</h2><p>请返回生成记录，查看任务当前进度。</p><button onClick={()=>go('create')}>返回 AIGC 生成</button></div>}{notice&&notice!=='提示词已复制'&&<p className="pg-task-feedback" role="alert">{notice}</p>}<TransientFeedback message={notice==='提示词已复制'?notice:''} onClear={()=>setNotice('')}/></>;
 if(closed)return <div className="pg-resume"><h2>继续你的创作</h2><button onClick={()=>setClosed(false)}>打开 AIGC 工作台</button><button onClick={()=>go('aigc')}>浏览作品</button></div>;
 return <section className={'pg-workspace'+(!stream.length?' pg-new-session':'')} role="dialog" aria-modal="true" aria-label="AIGC 生成工作台">
  <header className="pg-header">
   <div><strong>AIGC 生成</strong></div>
   <div className="pg-header-actions">
    <button type="button" className="pg-records-button" onClick={()=>go('records')}>生成记录</button>
    <button aria-label="收起 AIGC 生成工作台" onClick={()=>setClosed(true)}><img src={asset+'icons/arrow-down-s-line.svg'} alt=""/></button>
   </div>
  </header>
  <div className="pg-feed" ref={feed}><div className="pg-feed-inner">{stream.length?stream.map(r=><article className="pg-task" data-kind={r.item} data-task={r.id} key={r.id}><header><time>{r.createdAt?new Date(r.createdAt).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'时间未记录'}</time><span>{r.model?.replace(' · 标准模型','')} {r.ratio&&' · '+r.ratio}</span>{r.activityName&&<span>{r.activityName}</span>}</header><p className="pg-prompt">{r.input}</p>{rowRefs(r).length>0&&<div className="pg-reference-line"><span>参考素材</span>{rowRefs(r).map((u,i)=><button className="pg-history-reference" key={u} aria-label={'预览历史参考图 '+(i+1)} onClick={()=>setHistoryMedia({items:rowRefs(r),index:i})}><img src={u} alt="参考素材"/></button>)}</div>}{generationReady(r)?<><div className="pg-result-grid"><div className={'pg-output '+(r.item==='light-text'?'is-text':'')}><GenerationPreview task={r}/><button aria-label={taskOutput(r)?'查看生成结果':'查看任务详情'} onClick={()=>setPreview(r)}>{taskOutput(r)?'查看结果':'查看任务详情'}</button></div><section className="pg-result-settings" aria-label="本次生成参数">
    <h3>本次生成</h3><dl><dt>模型</dt><dd>{r.model||'未记录'}</dd>{r.ratio&&<><dt>画面比例</dt><dd>{r.ratio}</dd></>}{(r as VideoTask).resolution&&<><dt>{r.item==='light-video'?'视频画质':'分辨率'}</dt><dd>{(r as VideoTask).resolution}</dd></>}{(r as VideoTask).duration&&<><dt>时长</dt><dd>{(r as VideoTask).duration}</dd></>}<dt>演示积分</dt><dd>{r.points??'未记录'}</dd></dl>
  </section></div><footer><span className="pg-success">{taskOutput(r)?'有结果可查看':'记录已保存'}</span><GenerationDownload task={r}/><button onClick={()=>restore(r)}>继续调整</button><button onClick={()=>publish(r)}>{taskOutput(r)?'发布作品':'带入作品草稿'}</button></footer></>:r.status==='failed'?<div className="pg-task-feedback"><strong>本次生成未完成</strong><span>可调整提示词后重试。积分结算请查看原任务记录。</span><button onClick={()=>restore(r)}>重新编辑</button></div>:<div className="pg-task-feedback"><strong>正在生成</strong><span>结果将在这里展示，你可以继续浏览已有作品。</span><progress aria-label="生成进度"/></div>}</article>):<div className="pg-empty"><h2>开始一次创作</h2><p>选图片、视频或剧本，再描述你想得到的内容。积分在提交前显示。</p></div>}</div></div>
  <div className="pg-composer-wrap"><div className="pg-composer"><div className="pg-compose-heading"><label htmlFor="pg-prompt-input">创作提示词</label><kbd>Ctrl / ⌘ + Enter</kbd></div><div className="pg-materials">{mode!=='text'&&(capabilities.maxImages>0||refs.length>0)&&<div className="pg-refs">{refs.map((u,i)=><div key={u}><button type="button" className="pg-reference-thumb" aria-label={'预览参考图 '+(i+1)} onClick={()=>setImagePreview(i)}><img src={u} alt={'参考图 '+(i+1)}/></button><button aria-label={'移除参考图 '+(i+1)} onClick={()=>setRefs(refs.filter((_,n)=>n!==i))}><img src={asset+'icons/close-line.svg'} alt=""/></button></div>)}{refs.length<capabilities.maxImages&&<label className="pg-upload"><span>＋</span><small>{refs.length}/{capabilities.maxImages}</small><input type="file" accept="image/*" multiple={capabilities.maxImages>1} aria-label="添加参考图片" onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value='';if(files.some(f=>!f.type.startsWith('image/'))||files.length+refs.length>capabilities.maxImages){setNotice('请选择图片，最多 '+capabilities.maxImages+' 张');return;}const next=files.map(f=>URL.createObjectURL(f));urls.current.push(...next);setRefs([...refs,...next]);}}/></label>}</div>}
  {mode!=='text'&&(capabilities.acceptsVideo||referenceVideo)&&<div className="pg-video-reference">{referenceVideo?<><button type="button" className="pg-video-reference-open" onClick={()=>setVideoPreview(true)}><img src={asset+'icons/play-circle-line.svg'} alt=""/><span>{referenceVideo.name}<small>点击预览参考视频</small></span></button><button type="button" aria-label="移除参考视频" onClick={()=>{setReferenceVideo(null);setVideoPreview(false);}} data-dismiss-icon="true"><img src="/home-prototype/icons/close-line.svg" alt="" /></button></>:<label className="pg-video-upload" title={'添加参考视频（可选），单条不超过 '+capabilities.maxVideoMb+' MB'}><img src={asset+'icons/play-circle-line.svg'} alt=""/><span>添加参考视频</span><input type="file" accept={capabilities.videoAccept} aria-label="添加参考视频" onChange={e=>{chooseReferenceVideo(e.target.files?.[0]);e.target.value='';}}/></label>}</div>}
  </div><textarea ref={input} id="pg-prompt-input" aria-label="创作提示词" aria-describedby="pg-generation-guide" onKeyDown={event=>{if(event.key!=='Enter'||(!event.ctrlKey&&!event.metaKey)||event.repeat||event.nativeEvent.isComposing)return;event.preventDefault();if(!generationUnavailable)runGeneration();}} placeholder={mode==='text'?'描述故事主题、人物与情节…':mode==='video'?'描述画面、镜头运动和氛围…':'描述你想生成的画面，也可以添加参考图…'} value={prompt} onChange={e=>setPrompt(e.target.value)}/>
  <div className="pg-toolbar"><div><ParameterMenu label="创作类型" showLabel value={cfg.title} options={Object.values(config).map(c=>c.title)} onChange={switchMode} initialOpen={reviewOverlay==='aigc-type'}/>{choice.options.length>0&&<ParameterMenu label="生成模型" showLabel value={choice.label} options={choice.options.map(item=>item.label)} onChange={label=>{const selected=choice.options.find(item=>item.label===label);if(selected)setModel('code:'+selected.code);setNotice('');}} initialOpen={reviewOverlay==='aigc-model'}/>}{capabilities.ratios.length>0&&<ParameterMenu label="画面比例" value={ratioValue} options={capabilities.ratios} onChange={setRatio} initialOpen={reviewOverlay==='aigc-ratio'}/>}{capabilities.resolutions.length>0&&<ParameterMenu label={mode==='video'?'视频画质':'图片分辨率'} value={qualityValue} options={capabilities.resolutions} onChange={setQuality} initialOpen={reviewOverlay==='aigc-video-quality'}/>}{capabilities.durations.length>0&&<ParameterMenu label="视频时长" value={durationValue} options={capabilities.durations} onChange={setDuration} initialOpen={reviewOverlay==='aigc-video-duration'}/>}<ParameterMenu label="投稿活动" value={activities.find(a=>a.code===activity)?.name||(activity?'原活动不可用，请重新选择':'不参与活动')} options={['不参与活动',...activities.map(a=>a.name)]} onChange={name=>{setActivity(activities.find(a=>a.name===name)?.code||'');store.removeItem('cp-activity-task');}} initialOpen={reviewOverlay==='aigc-activity'}/></div><button type="button" className="pg-template-link" onClick={()=>go("official-templates")}>官方模板</button><button className="pg-generate" disabled={generationUnavailable} aria-keyshortcuts="Control+Enter Meta+Enter" onClick={runGeneration}>{submitted?'生成中':!choice.model?'暂无可用模型':quote===null?'报价待确认':insufficient?'积分不足 · 查看会员':'生成 · '+quote+' 积分'}<img src={asset+'icons/arrow-up-line.svg'} alt=""/></button></div>
  {(modelNotice||materialIssue)&&<p className="pg-task-feedback" role="status">{modelNotice||materialIssue}</p>}
  </div><small className="pg-disclaimer" id="pg-generation-guide">{generationDemoNotice}</small></div>
  <MediaPreview title="参考素材预览" items={videoPreview&&referenceVideo?[{src:referenceVideo.url,type:"video",name:referenceVideo.name}]:refs.map((src,i)=>({src,name:"参考图 "+(i+1)}))} index={videoPreview?0:imagePreview} onIndexChange={setImagePreview} onClose={()=>{setVideoPreview(false);setImagePreview(null)}}/>
  {resultView}{historyPreview}
  {notice&&notice!=='提示词已复制'&&<p className="pg-task-feedback" role="alert">{notice}</p>}<TransientFeedback message={notice==='提示词已复制'?notice:''} onClear={()=>setNotice('')}/>
 </section>;
}