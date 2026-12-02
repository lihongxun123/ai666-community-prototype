'use client';
import {saveMemberReturnMedia,restoreMemberReturnMedia,rememberTaskImages,taskImages} from './member-return-media';
import {membershipDestination} from '../membership/page-content';
import {readPublishedEventConfigs} from '../b-prototype/retained-event-config';
import {ResultDesktopGuide} from './desktop-continuation';
import {MediaPreview} from './media-preview';
import {TransientFeedback} from './transient-feedback';
/* eslint-disable next/no-img-element -- Bundled prototype assets. */
import { useEffect, useRef, useState } from 'react';
import { prototypeStore as store, taskHistory, pointBalance, currentTarget, type PrototypeTask } from './storage';
import { createPortal } from 'react-dom';
import { readCActivities } from './retained-activities';
import './light-workbench.css';
import {PcGeneration} from './pc-generation';
import {ParameterMenu} from './parameter-menu';
import {readAigcModels} from '../b-prototype/aigc-model';
import {GenerationDownload,GenerationPreview} from './generation-preview';
import {coastScript,taskOutput,generationDraft,generationReady,reusableReference} from './generation-output';
import {writeGenerationTask,generationDemoNotice,acceptsGenerationVideo,generationCapabilities,generationModel,generationMode,generationModes as modes,supportedValue,useGenerationModels,type GenerationMode as Mode,type GenerationTaskParameters} from './generation-model';

type GenerationTask=PrototypeTask & GenerationTaskParameters;
type ReferenceVideo={url:string;name:string;file?:File};
function draft() { try { return JSON.parse(store.getItem('cp-light-create-draft') || '{}'); } catch { return {}; } }
// Review fixtures stay outside the task ledger and do not consume demonstration points.
function sampleHistory(): PrototypeTask[] {
  const now = new Date(); const date = (days: number, hour: number) => { const value = new Date(now); value.setDate(value.getDate()-days); value.setHours(hour,0,0,0); return value.getTime(); };
  return [
    {id:'sample-light-image-complete',output:{kind:'image',src:'/home-prototype/sea.png',description:'落日照亮海面和沙滩'},item:'light-image',input:'海边日落，浪花映着暖金色的光',model:'图片模型 · 标准模型',ratio:'16:9',referenceName:'海岸参考图',activityCode:'ai_image_challenge',activityName:'生图挑战',points:10,status:'completed',createdAt:date(0,9)},
    {id:'sample-light-video-running',item:'light-video',input:'镜头沿海岸缓缓推进，海面泛起微光',model:'视频模型 · 标准模型',ratio:'16:9',referenceName:'海岸参考图',points:20,status:'running',createdAt:date(0,8)},
    {id:'sample-light-text-complete',output:{kind:'text',text:coastScript},item:'light-text',input:'写一段寻找晨光的海边短片剧本',model:'文字模型 · 创意模型',points:2,status:'completed',createdAt:date(1,16)},
    {id:'sample-light-video-complete',output:{kind:'video',src:'/home-prototype/sea-sample.mp4',description:'海岸晚霞',captions:'/home-prototype/sea-sample.vtt'},item:'light-video',input:'海岸风景短片，记录浪花与晚霞',model:'视频模型 · 标准模型',ratio:'16:9',points:20,status:'completed',createdAt:date(1,14)},
    {id:'sample-light-image-failed',item:'light-image',input:'尝试柔和光线下的海边构图',model:'图片模型 · 创意模型',ratio:'4:3',points:10,status:'failed',createdAt:date(1,10)},
    {id:'sample-light-text-earlier',output:{kind:'text',text:'清晨的小镇还没有人开门。我沿着石阶往下走，面包房的窗上已经起了雾。小时候，总有人站在那扇窗后等我。'},item:'light-text',input:'清晨小镇，一段关于回忆的独白',model:'文字模型 · 标准模型',points:2,status:'completed',createdAt:date(3,11)},
  ];
}
export function readGenerationHistory(includeSamples = false) {
  const tasks = taskHistory().filter(task => task.item?.startsWith('light-') && !task.id?.startsWith('sample-light-'));
  return includeSamples ? [...tasks, ...sampleHistory()] : tasks;
}
function MobileLightWorkbench({ state, go }: { state: string; go: (page: string) => void }) {
  const [reviewOverlay] = useState(()=>typeof window==='undefined'?'':new URLSearchParams(window.location.search).get('reviewOverlay')||'');
  const reviewMenu=reviewOverlay==='aigc-model'||reviewOverlay==='aigc-ratio';
  const [type, setType] = useState<Mode>(() => reviewMenu?'image':generationMode(state.startsWith('create-')?state.slice(7):draft().type));
  const [prompt, setPrompt] = useState<string>(() => draft().prompt || '');
  const [ratio, setRatio] = useState(() => reviewMenu?'1:1':draft().ratio || '1:1');
  const [quality,setQuality]=useState(()=>draft().quality||'');
  const [duration,setDuration]=useState(()=>draft().duration||'');
  const [references, setReferences] = useState<{file?: File; url: string; name?: string}[]>(() => (draft().references || []).filter((reference:{url:string})=>reusableReference(reference.url)));
  const [referenceVideo,setReferenceVideo]=useState<ReferenceVideo|null>(null);
  const [previewVideo,setPreviewVideo]=useState<ReferenceVideo|null>(null);
  const taskVideos=useRef<Record<string,ReferenceVideo>>({});
  const referenceUrls = useRef<string[]>([]);
  const taskReferences = useRef<Record<string, {file?: File; url: string; name?: string}[]>>({});
  const [toolsSlot, setToolsSlot] = useState<HTMLElement | null>(null);
  useEffect(() => { setToolsSlot(document.getElementById('create-tools-slot')); }, []);
  const [history, setHistory] = useState(false);
  const [historyType, setHistoryType] = useState('all');
  const [collapsed, setCollapsed] = useState(!reviewMenu&&['running','completed','failure'].includes(state));
  const [referenceIndex,setReferenceIndex]=useState<number|null>(null);
  const handoffReview=typeof window!=='undefined'&&window.parent!==window&&['result-image','result-video','result-text'].includes(new URLSearchParams(window.location.search).get('handoffReview')||'');
  const [previewResult, setPreviewResult] = useState(handoffReview);
  const [model, setModel] = useState<string>(()=>{
    const entry=draft();if(reviewMenu||entry.type!==type)return '';
    const code=entry.modelCode||entry.templateModel;
    return code?'code:'+code:entry.model||'';
  });
  const models=useGenerationModels();
  const choice=generationModel(models,type,model);
 useEffect(()=>{if(choice.model&&model!=='code:'+choice.model.code)setModel('code:'+choice.model.code);},[choice.model?.code,model]);
  const capabilities=generationCapabilities(choice.model,type);
  const quote=capabilities.quote;
  const ratioValue=supportedValue(ratio,capabilities.ratios);
  const qualityValue=supportedValue(quality,capabilities.resolutions);
  const durationValue=supportedValue(duration,capabilities.durations);
  const modelNotice=choice.issue||(quote===null?'当前模型的积分报价暂不可用。':'');
  const materialIssue=type==='text'||!choice.model?'':references.length>capabilities.maxImages
    ? (capabilities.maxImages?'请保留最多 '+capabilities.maxImages+' 张参考图。':'当前模型不支持参考图，请移除参考图或选择其他模型。')
    : referenceVideo&&(!capabilities.acceptsVideo||referenceVideo.file&&!acceptsGenerationVideo(referenceVideo.file,capabilities))?'当前模型不支持此参考视频，请移除或更换。':'';
  const chooseVideo=(file?:File)=>{
    if(!file)return;
    if(!acceptsGenerationVideo(file,capabilities)){
      setMessage('请选择模型支持的参考视频，大小不超过 '+capabilities.maxVideoMb+' MB。');
      return;
    }
    const url=URL.createObjectURL(file);
    referenceUrls.current.push(url);
    setReferenceVideo({url,name:file.name,file});
    setMessage('');
  };
  useEffect(() => () => referenceUrls.current.forEach(url => URL.revokeObjectURL(url)), []);
  const [showSamples] = useState(() => {
    if (typeof window === 'undefined') return false;
    const route = new URLSearchParams(window.location.search);
    return route.get('embed') === '1' || Boolean(reviewOverlay) || ['running', 'completed', 'failure'].includes(state) || Boolean(route.get('task')?.startsWith('sample-light-'));
  });
  const [rows, setRows] = useState(() => readGenerationHistory(showSamples));
  const [selected, setSelected] = useState(() => typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('task') || (state === 'running' ? 'sample-light-video-running' : state === 'completed' ? 'sample-light-image-complete' : state === 'failure' ? 'sample-light-image-failed' : ''));
  const [message, setMessage] = useState(() => store.getItem('cp-pc-reference-missing')==='1' ? '原参考素材不可用，请重新选择后继续调整。' : '');
  useEffect(() => { store.removeItem('cp-pc-reference-missing'); }, []);
  const busy = useRef(false);
  const savingReturn=useRef(false);
  useEffect(()=>{
    let active=true;
    restoreMemberReturnMedia((images,video)=>{
      if(!active)return false;
      referenceUrls.current.push(...images.map(image=>image.url).filter(url=>url.startsWith('blob:')));
      setReferences(images);
      if(video){
        if(video.url.startsWith('blob:'))referenceUrls.current.push(video.url);
        setReferenceVideo({url:video.url,name:video.name||'参考视频'});
      }
      return true;
    }).catch(()=>{if(active)setMessage('原参考素材暂时不可用，可重新选择后继续。');});
    return ()=>{active=false;};
  },[]);
  const openMembership=async()=>{
    if(savingReturn.current||quote===null)return;
    savingReturn.current=true;
    try{await saveMemberReturnMedia(references.map(r=>({url:r.url,name:r.name||r.file?.name})),referenceVideo);go(membershipDestination('generate',currentTarget(),quote));}
    catch{setMessage('参考素材还没有保存，请保留此页并重试。');}
    finally{savingReturn.current=false;}
  };
  const task = rows.find(t => t.id === selected);
  const [savedRefs,setSavedRefs]=useState<{id?:string;images:{url:string;name?:string}[]}>({images:[]});
  useEffect(()=>{
    let active=true;
    if(task?.referenceSet)void taskImages(task.referenceSet).then(images=>{if(active)setSavedRefs({id:task.id,images});});
    return ()=>{active=false;};
  },[task?.id,task?.referenceSet]);
  const referencesFor=(row:PrototypeTask)=>taskReferences.current[row.id||''] || (['sample-light-image-complete','sample-light-video-running'].includes(row.id||'')?[{url:'/home-prototype/sea.png',name:'海岸参考图'}]:savedRefs.id===row.id?savedRefs.images:[]);
  const running = task?.status === 'queued' || task?.status === 'running';
  const linked = store.getItem('cp-activity') === '1';
  const activityOptions = readCActivities().filter(activity => activity.status === '进行中' && !activity.locked && activity.publishKind === 'work' && activity.tasks.some(task => task.action?.includes('发布')) && (()=>{const p=readPublishedEventConfigs().find(c=>c.code===activity.code)?.extra_config.publish_config;return !p?.content_types.length||p.content_types.includes(type==='image'?2:type==='video'?3:4)})());
  const selectedActivity = linked ? store.getItem('cp-activity-code') || '' : '';
  const chooseActivity = (code: string) => {
    ['cp-activity','cp-activity-code','cp-activity-name','cp-activity-task'].forEach(key => store.removeItem(key));
    const activity = activityOptions.find(item => item.code === code);
    if (activity) { store.setItem('cp-activity', '1'); store.setItem('cp-activity-code', activity.code); store.setItem('cp-activity-name', activity.name); }
    refresh();
  };
  const refresh = () => setRows(readGenerationHistory(showSamples));
  useEffect(() => {
    const updateRows = () => setRows(readGenerationHistory(showSamples));
    window.addEventListener('cp-task-change', updateRows);
    return () => window.removeEventListener('cp-task-change', updateRows);
  }, [showSamples]);
  useEffect(() => {
    if(reviewMenu)return;
    store.setItem('cp-light-create-draft', JSON.stringify({ type, prompt, ratio:ratioValue||ratio, quality:qualityValue||quality, duration:durationValue||duration, model:choice.model?.name||model, modelCode:choice.model?.code||choice.previous||undefined, references:references.filter(reference=>reusableReference(reference.url)).map(({url,name})=>({url,name})) }));
  }, [type,prompt,ratio,quality,duration,ratioValue,qualityValue,durationValue,model,choice.model?.name,choice.model?.code,choice.previous,reviewMenu,references]);
  useEffect(() => {
    const timers = rows.filter(row => !row.id?.startsWith('sample-light-') && ['queued', 'running'].includes(row.status)).map(row => window.setTimeout(() => {
      writeGenerationTask({ ...row, status: state === 'failure' ? 'failed' : row.status === 'queued' ? 'running' : 'completed' }); busy.current = false;
    }, row.status === 'queued' ? 1200 : 2200));
    return () => timers.forEach(window.clearTimeout);
  }, [rows, state]);
  const authenticate = () => {
    if (store.getItem('cp-auth') === '1') return true;
    store.setItem('cp-login-background', currentTarget()); store.setItem('cp-return', currentTarget()); go('login'); return false;
  };
  const generate = () => {
    if (busy.current||running||!choice.model||quote===null||materialIssue) return;
    if (!prompt.trim()) { setMessage('请输入创作描述'); return; }
    if (!authenticate()) return;
    const latest=generationModel(readAigcModels(),type,'code:'+choice.model.code);
    if(latest.model?.code!==choice.model.code||JSON.stringify(generationCapabilities(latest.model,type))!==JSON.stringify(capabilities)){setMessage('模型选项或积分报价已更新，请重新确认。');return;}
    if(pointBalance()<quote||state==='insufficient'){void openMembership();return;}
    if(selectedActivity&&!activityOptions.some(a=>a.code===selectedActivity)){setMessage('当前活动已失效或不支持此类型，请重新选择活动或取消关联。');return;}
    busy.current = true; setMessage('');
    const next: GenerationTask = { id: 'light-' + Date.now(), item: 'light-' + type, input: prompt.trim(), model:choice.model.name, modelCode:choice.model.code, ratio:ratioValue||undefined, resolution:qualityValue||undefined, duration:durationValue||undefined, referenceVideoName:type==='video'?referenceVideo?.name:undefined, referenceName:type==='text'?undefined:references.map(r=>r.file?.name||r.name||'参考素材').join('、')||undefined, activityTask: linked ? store.getItem('cp-activity-task') || undefined : undefined, points:quote,count: 1, createdAt: Date.now(), status: 'queued', demoFailure: state === 'failure', activityCode: linked ? store.getItem('cp-activity-code') || undefined : undefined, activityName: linked ? store.getItem('cp-activity-name') || undefined : undefined };
    if(type!=='text'){
      next.referenceSet=rememberTaskImages(references.filter(r=>reusableReference(r.url)).map(({url,name})=>({url,name})));
      next.referenceCount=references.length;
    }
    taskReferences.current[next.id!] = type==='text'?[]:[...references];
    if(type==='video'&&referenceVideo)taskVideos.current[next.id!]=referenceVideo;
    writeGenerationTask(next); setSelected(next.id!); setCollapsed(true);
  };
  const restoreTask = async () => {
    if (!task) return;
    setPrompt(task.input||'');setType(generationMode(task.item?.replace('light-','')));
    setRatio(task.ratio||'');setModel((task as GenerationTask).modelCode?'code:'+(task as GenerationTask).modelCode:task.model?.split(' · ')[0]||'');
    setQuality((task as GenerationTask).resolution||'');setDuration((task as GenerationTask).duration||'');
    const stored=referencesFor(task);
    const available=stored.length?stored:await taskImages(task.referenceSet);
    setReferences(available);
    setReferenceVideo(taskVideos.current[task.id!]||null);
    ['cp-activity','cp-activity-code','cp-activity-name','cp-activity-task'].forEach(key => store.removeItem(key));
    if (task.activityCode) { store.setItem('cp-activity','1'); store.setItem('cp-activity-code',task.activityCode); store.setItem('cp-activity-name',task.activityName || '活动投稿'); if(task.activityTask) store.setItem('cp-activity-task',task.activityTask); }
    setMessage((task as GenerationTask).referenceVideoName&&!taskVideos.current[task.id!]?'原参考视频不可用，请重新选择后继续调整。':task.referenceName&&available.length<(task.referenceCount||1)?'请重新选择参考图：'+task.referenceName:'');
    setCollapsed(false);
  };
  const filteredHistory = [...rows].filter(row => historyType === 'all' || row.item === 'light-' + historyType).sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0));
  const historyGroups = filteredHistory.reduce<{key: string; label: string; rows: PrototypeTask[]}[]>((groups, row) => {
    const date = row.createdAt ? new Date(row.createdAt) : null;
    const key = date ? date.toLocaleDateString('sv-SE') : 'unknown';
    const today = new Date(); const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
    const label = !date ? '更早' : key === today.toLocaleDateString('sv-SE') ? '今天' : key === yesterday.toLocaleDateString('sv-SE') ? '昨天' : date.getFullYear() === today.getFullYear() ? (date.getMonth()+1)+'月'+date.getDate()+'日' : date.getFullYear()+'年'+(date.getMonth()+1)+'月'+date.getDate()+'日';
    const group = groups.find(item => item.key === key);
    if (group) group.rows.push(row); else groups.push({key,label,rows:[row]});
    return groups;
  }, []);
  const publish = () => {
    if (!task || !authenticate()) return;
    store.setItem('cp-task',JSON.stringify(task));
    store.setItem('cp-post-kind','work'); store.removeItem('cp-circle'); store.setItem('cp-source','light-result');
    store.setItem('cp-result', JSON.stringify(generationDraft(task))); go('post-edit');
  };
  const renderTaskInfo = (row: PrototypeTask, detail = false) => {
    const referenceImages = referencesFor(row).map(item=>item.url);
    return <div className={"lw-task-info" + (detail ? " lw-detail-info" : "")}>
      {row.referenceName && <section className="lw-task-references"><header><h3>参考素材</h3>{referenceImages.length > 0 && <small>{referenceImages.length} 张图片</small>}</header>{referenceImages.length > 0 ? <div>{referenceImages.map((url,index) => <figure key={url}><img src={url} alt={'参考图 '+(index+1)} /><figcaption>参考图 {index+1}</figcaption></figure>)}</div> : <small>{row.referenceName}（请重新选择本地参考图后继续调整）</small>}</section>}
      {detail && <section className="lw-detail-summary"><header><h3>{row.item === 'light-text' ? '剧本创作' : row.item === 'light-video' ? '视频生成' : '图片生成'}</h3><span>{taskOutput(row)?'有结果可查看':'仅保存记录'}</span></header><dl><div><dt>模型</dt><dd>{row.model}</dd></div>{row.ratio&&<div><dt>比例</dt><dd>{row.ratio}</dd></div>}{(row as GenerationTask).resolution&&<div><dt>画质</dt><dd>{(row as GenerationTask).resolution}</dd></div>}{(row as GenerationTask).duration&&<div><dt>时长</dt><dd>{(row as GenerationTask).duration}</dd></div>}<div><dt>积分</dt><dd>{row.points} 积分</dd></div>{row.activityName && <div><dt>投稿活动</dt><dd>{row.activityName}</dd></div>}</dl></section>}<div className="lw-task-meta" aria-label="生成参数"><span>{row.model || '未记录'}</span>{row.item !== 'light-text' && row.ratio && <span>{row.ratio}</span>}<span>{row.points ?? '—'} 积分{row.status === 'failed' ? '（已释放）' : ''}</span>{row.activityName && <span>{row.activityName}</span>}</div>
      {detail ? <section className="lw-detail-prompt"><header><h3>提示词</h3><button onClick={async () => {try {await navigator.clipboard.writeText(row.input || '');setMessage('提示词已复制');} catch {setMessage('复制失败，请手动选择提示词复制');}}}>复制</button></header><p className="lw-full-prompt">{row.input || '未记录提示词'}</p></section> : <p className="lw-full-prompt">{row.input || '未记录提示词'}</p>}
    </div>;
  };
  return <section className={'lw-workbench'+(reviewMenu?' lw-review-menu':'')+(!task?' lw-new-session':'')}>
    {toolsSlot ? createPortal(<div className="lw-nav-tools"><button onClick={() => go('community')}>找灵感</button><button className="lw-history-trigger" aria-label="生成记录" title="生成记录" onClick={() => setHistory(true)}><img src="/home-prototype/icons/time-line.svg" alt="" /></button></div>, toolsSlot) : <div className="lw-nav-tools lw-tools"><button onClick={() => go('community')}>找灵感</button><button className="lw-history-trigger" aria-label="生成记录" title="生成记录" onClick={() => setHistory(true)}><img src="/home-prototype/icons/time-line.svg" alt="" /></button></div>}
    <div className="lw-template-access"><button onClick={()=>go("official-templates")}>浏览官方模板 <span aria-hidden="true">›</span></button></div>
    <div className="lw-stage" aria-live="polite">
      {!task ? <div className="lw-empty"><h2>开始一次创作</h2><p>选一种类型，再描述你想得到的内容。积分在提交前显示。</p></div> : <article className="lw-result">
        <div className="lw-task-date">{task.createdAt ? <time dateTime={new Date(task.createdAt).toISOString()}><strong>{new Date(task.createdAt).toLocaleDateString('zh-CN',{month:'2-digit',day:'2-digit'}).replace('/','.')}</strong><span>{new Date(task.createdAt).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}</span></time> : '生成记录'}</div>
        {renderTaskInfo(task)}
        {running ? <><div className="lw-generation-progress"><strong>{task.status==='queued'?'排队中':task.id==='sample-light-video-running'?'生成中 27%':'生成中'}</strong><progress aria-label="生成进度" max={100} value={task.id==='sample-light-video-running'?27:undefined}/></div></> : generationReady(task) ? <>
          <div className="lw-result-media"><GenerationPreview task={task}/></div>
          {taskOutput(task)&&<output className="lw-success">{task.id?.startsWith('sample-light-')?'示例结果':'生成结果'}</output>}
          <div className="lw-result-actions"><button onClick={() => setPreviewResult(true)}>{taskOutput(task)?'查看结果':'查看任务详情'}</button><GenerationDownload task={task}/><button onClick={restoreTask}>继续调整</button><button onClick={publish}>{!taskOutput(task)?'带入作品草稿':task.activityCode ? '发布 / 投稿' : '发布作品'}</button></div>
        </> : <div className="lw-progress" role="status"><strong>生成失败</strong><p>本次生成未完成，积分已释放</p><button onClick={() => { restoreTask(); setSelected(''); }}>重新编辑</button></div>}
      </article>}
    </div>
    <div className="lw-composer" data-mode={type} data-collapsed={collapsed}>
      {collapsed ? <button className="lw-expand" onClick={() => { if (running) setSelected(''); setCollapsed(false); }} aria-expanded="false">继续创作 <span>展开输入框 ↑</span></button> : <>
      {task && <button className="lw-collapse" onClick={() => setCollapsed(true)} aria-label="收起创作输入框">收起 ↓</button>}
      <div className="lw-tabs">{Object.entries(modes).map(([key, mode]) => <button key={key} aria-pressed={type === key} onClick={()=>{if(key===type)return;setType(key as Mode);setModel('');setMessage('');}}>{mode.title}</button>)}</div>
      {type!=='text'&&(capabilities.maxImages>0||references.length>0)&&<div className="lw-references">{references.map((reference, index) => <div className="lw-reference" key={reference.url}><button type="button" className="lw-reference-preview" aria-label={'预览参考图 '+(index+1)} onClick={()=>setReferenceIndex(index)}><img src={reference.url} alt={'参考图 '+(index+1)}/></button><button aria-label={'移除参考图 ' + (index + 1)} onClick={() => setReferences(items => items.filter(item => item.url !== reference.url))}>×</button></div>)}{references.length<capabilities.maxImages&&<label className="lw-upload">＋<small>参考图 {references.length}/{capabilities.maxImages}</small><input aria-label="添加参考图" type="file" accept="image/*" multiple={capabilities.maxImages>1} onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ''; if (files.some(file => !file.type.startsWith('image/'))) { setMessage('请选择图片文件'); return; } if(files.length+references.length>capabilities.maxImages){setMessage('最多添加 '+capabilities.maxImages+' 张参考图');return;} setReferences(items => [...items, ...files.map(file => { const url = URL.createObjectURL(file); referenceUrls.current.push(url); return {file, url}; })]); setMessage(''); }} /></label>}</div>}
      {type!=='text'&&(capabilities.acceptsVideo||referenceVideo)&&<div className="lw-reference-video">
        {referenceVideo?<><button type="button" onClick={()=>setPreviewVideo(referenceVideo)}>{referenceVideo.name}</button><button type="button" aria-label="移除参考视频" onClick={()=>setReferenceVideo(null)}>移除</button></>:<label>添加参考视频<input type="file" aria-label="添加参考视频" accept={capabilities.videoAccept} onChange={event=>{chooseVideo(event.target.files?.[0]);event.target.value='';}}/></label>}
      </div>}
      <label className="lw-prompt-label" htmlFor="lw-prompt-input">创作提示词</label>
      <textarea id="lw-prompt-input" aria-describedby="lw-generation-guide" aria-label="创作描述" placeholder={type==='text'?'描述故事主题、人物与情节…':type==='video'?'描述画面、镜头运动和氛围…':'描述你想生成的画面…'} value={prompt} onChange={e => setPrompt(e.target.value)} />
      <label className="lw-activity-picker"><span>活动投稿</span><select aria-label="活动投稿" value={selectedActivity} onChange={e => chooseActivity(e.target.value)}><option value="">暂不参加</option>{selectedActivity && !activityOptions.some(item => item.code === selectedActivity) && <option value={selectedActivity} disabled>{store.getItem('cp-activity-name') || '原活动'}（暂不可选）</option>}{activityOptions.map(activity => <option key={activity.code} value={activity.code}>{activity.name}</option>)}</select></label>

      {message && message!=='提示词已复制' && <p role="alert">{message}</p>}
       {(modelNotice||materialIssue)&&<p role="status">{modelNotice||materialIssue}</p>}
       <div className="lw-bottom-toolbar">
         <div className="lw-generation-settings">
         <h3>生成设置</h3>
         <div className="lw-parameters">
           {choice.options.length>0&&<ParameterMenu label="生成模型" showLabel value={choice.label} options={choice.options.map(item=>item.label)} onChange={label=>{const selected=choice.options.find(item=>item.label===label);if(selected)setModel('code:'+selected.code);setMessage('');}} initialOpen={reviewOverlay==='aigc-model'}/>}
           {capabilities.ratios.length>0&&<ParameterMenu label="画面比例" value={ratioValue} onChange={setRatio} options={capabilities.ratios} initialOpen={reviewOverlay==='aigc-ratio'}/>}
           {capabilities.resolutions.length>0&&<ParameterMenu label={type==='video'?'视频画质':'图片分辨率'} value={qualityValue} onChange={setQuality} options={capabilities.resolutions}/>}
           {capabilities.durations.length>0&&<ParameterMenu label="视频时长" value={durationValue} onChange={setDuration} options={capabilities.durations}/>}
         </div></div>
         <div className="lw-submit"><button aria-label={quote!==null?'开始生成，预计消耗'+quote+'积分':choice.model?'报价待确认':'暂无可用模型'} disabled={!prompt.trim()||Boolean(running)||quote===null||Boolean(materialIssue)} onClick={generate}>{running?'生成中':!choice.model?'暂无可用模型':quote===null?'报价待确认':'生成 · '+quote+' 积分'}</button></div>
       </div>
      </>}
    </div>
    <p className="lw-demo-note" id="lw-generation-guide">{generationDemoNotice}</p>
    <TransientFeedback message={message==='提示词已复制'?message:''} onClear={()=>setMessage('')}/>
    {history && <div className="lw-history-mask"><dialog open className="lw-history" aria-modal="true" aria-label="生成记录" onKeyDown={e => {if(e.key === 'Escape') setHistory(false);}}><header><button autoFocus aria-label="返回创作" onClick={() => setHistory(false)}><img src="/home-prototype/icons/arrow-left-s-line.svg" alt="" /></button><h2>生成记录</h2><span /></header><div className="lw-history-body"><div className="lw-tabs" aria-label="记录类型">{[['all','全部'],['image','图片'],['video','视频'],['text','剧本']].map(([key,title]) => <button key={key} aria-pressed={historyType === key} onClick={() => setHistoryType(key)}>{title}</button>)}</div><p className="lw-history-count">{filteredHistory.length} 条记录</p>{historyGroups.length ? historyGroups.map(group => <section className="lw-history-group" key={group.key}><div className="lw-history-date"><strong>{group.label}</strong><small>{group.rows.length} 条</small></div>{group.rows.map(row => <button className="lw-history-row" key={row.id} onClick={() => {setSelected(row.id!);setHistory(false);setCollapsed(true);}}><span className="lw-history-thumbnail">{taskOutput(row)?.kind==='image' && row.output?.kind==='image' ? <img src={row.output.src} alt="" /> : <img className="lw-history-kind-icon" src={'/home-prototype/icons/'+(row.item==='light-video'?'play-circle-line':row.item==='light-text'?'file-text-line':'image-line')+'.svg'} alt="" />}</span><span className="lw-history-copy"><strong>{row.input || '未命名创作'}</strong><small>{row.item === 'light-video' ? '视频生成' : row.item === 'light-text' ? '剧本创作' : '图片生成'}{row.points !== undefined ? ' / '+row.points+' 积分' : ''}</small><small>{row.model || '模型信息待同步'}</small></span><span className={'lw-history-status '+row.status}>{generationReady(row) ? '已完成' : row.status === 'failed' ? '生成失败' : row.status === 'queued' ? '排队中' : '生成中'}<img src="/home-prototype/icons/arrow-right-s-line.svg" alt="" /></span></button>)}</section>) : <div className="lw-history-empty"><p>{historyType === 'all' ? '还没有生成记录' : '还没有'+(historyType === 'image' ? '图片' : historyType === 'video' ? '视频' : '剧本')+'生成记录'}</p></div>}</div></dialog></div>}
    <MediaPreview title="参考素材预览" items={previewVideo?[{src:previewVideo.url,type:"video",name:previewVideo.name}]:references.map((r,i)=>({src:r.url,name:r.name||"参考图 "+(i+1)}))} index={previewVideo?0:referenceIndex} onIndexChange={setReferenceIndex} onClose={()=>{setPreviewVideo(null);setReferenceIndex(null);}}/>
    {previewResult && task && generationReady(task) && <div className="lw-result-overlay" role="dialog" aria-modal="true" aria-label="生成结果"><header><button aria-label="返回创作结果" onClick={() => setPreviewResult(false)}><img src="/home-prototype/icons/arrow-left-s-line.svg" alt="" /></button><h2>生成结果</h2><span /></header><div className="lw-result-detail"><div className="lw-result-media"><GenerationPreview task={task}/></div>{renderTaskInfo(task, true)}{handoffReview&&<ResultDesktopGuide/>}{message && message!=='提示词已复制' && <p className="lw-detail-notice" role="status">{message}</p>}<div className="lw-result-actions"><GenerationDownload task={task}/><button onClick={() => {setPreviewResult(false);restoreTask();}}>继续调整</button><button onClick={publish}>{!taskOutput(task)?'带入作品草稿':task.activityCode ? '发布 / 投稿' : '发布作品'}</button></div></div></div>}
  </section>;
}

export function LightWorkbench(props:{state:string;go:(page:string)=>void}) {
 const [rows,setRows]=useState(() => readGenerationHistory(true));
 useEffect(()=>{const refresh=()=>setRows(readGenerationHistory(true));window.addEventListener('cp-task-change',refresh);return()=>window.removeEventListener('cp-task-change',refresh);},[]);
 return typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('device')==='pc'?<PcGeneration {...props} rows={rows}/>:<MobileLightWorkbench {...props}/>;
}

export function GenerationResult({state,go}:{state:string;go:(page:string)=>void}) { return <PcGeneration key={state} state={state} go={go} rows={readGenerationHistory(true)} resultOnly/>; }
