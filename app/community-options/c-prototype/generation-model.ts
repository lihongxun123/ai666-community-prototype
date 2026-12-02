'use client';
import {useEffect,useState} from 'react';
import {readAigcModels,saveDemoGeneration,demoGenerationFailed,type AigcModel} from '../b-prototype/aigc-model';
import {systemStorageKey} from '../b-prototype/system-model';
import {currentAccountId} from '../active-account';
import {writeTask,type PrototypeTask} from './storage';

export const generationModes={image:{title:'图片生成'},text:{title:'剧本创作'},video:{title:'视频生成'}};
export const generationDemoNotice='本地演示会保存提示词和参数，自定义内容不会生成文件。';
export type GenerationMode=keyof typeof generationModes;
export type GenerationTaskParameters={modelCode?:string;resolution?:string;duration?:string;referenceVideoName?:string};
export function writeGenerationTask(task:PrototypeTask & GenerationTaskParameters){
  const {id,modelCode,createdAt,points}=task;
  if(id&&modelCode&&createdAt&&points!==undefined){
    if(demoGenerationFailed(id))task={...task,status:'failed'};
    saveDemoGeneration({
      ...task,id,userId:currentAccountId(),modelCode,createdAt,points,
      kind:generationMode(task.item?.replace('light-','')),modelName:task.model||modelCode,
      prompt:task.input||'',output:task.output,
    });
  }
  const completed=['completed','success'].includes(task.status);
  writeTask(completed?{...task,completedAt:task.completedAt||Date.now()}:task);
}

export function generationMode(value:unknown):GenerationMode{
  return value==='text'||value==='video' ? value : 'image';
}

export function generationModel(models:AigcModel[],mode:GenerationMode,selected:string){
  const byType=models.filter(item=>item.output_types.includes(mode));
  const options=byType.filter(item=>item.status==='1');
  const code=selected.startsWith('code:')?selected.slice(5):'';
  const requested=byType.find(item=>code?item.code===code:item.code===selected||item.name===selected);
  const stopped=Boolean(requested&&requested.status!=='1');
  const blocked=stopped||Boolean(code&&!requested);
  const model=blocked ? undefined : requested||options[0];
  const label=(item:AigcModel)=>
    options.filter(other=>other.name===item.name).length>1 ? item.name+' · '+item.code : item.name;
  return {
    model,
    label: model ? label(model) : blocked ? '重新选择模型' : '暂无可用模型',
    previous:requested?.code||code,
    options:options.map(item=>({code:item.code,label:label(item)})),
    issue:stopped?'原模型已停用，请重新选择。':blocked?'原模型不再适用于此创作类型，请重新选择。':!model?'当前类型暂无可用模型。':'',
  };
}

function optionValues(value:unknown):string[]{
  return Array.isArray(value) ? [...new Set(value.flatMap(item=>{
    const raw=item&&typeof item==='object'&&'value' in item?item.value:item;
    return typeof raw==='string'||typeof raw==='number'?[String(raw).trim()]:[];
  }).filter(Boolean))] : [];
}

export function generationCapabilities(model:AigcModel|undefined,mode:GenerationMode){
  const form=model?.frontend_config.model_form||{};
  const declared=(key:string)=>Object.hasOwn(form,key)||Object.hasOwn(form,key+'_count');
  const supports=(key:string)=>{
    const types=Array.isArray(form[key+'_type'])?optionValues(form[key+'_type']):[form[key+'_type']].filter(Boolean);
    return declared(key)&&Number(form[key+'_count'])!==0&&(!types.length||types.includes('url'));
  };
  const configured=Number(form.image_count);
  const ratios=mode==='text'?[]:optionValues(form.ratio??form.aspect_ratios??model?.aspect_ratios);
  const resolutions=mode==='text'?[]:optionValues(form.resolution??model?.resolutions);
  const durations=mode==='video'?optionValues(form.duration).map(value=>value.endsWith('秒')?value:value+'秒'):[];
  const videoLimit=Number(form.video_max_size_mb??form.video_size_mb);
  return {
    ratios,resolutions,durations,
    maxImages:mode!=='text'&&supports('image')?Number.isInteger(configured)&&configured>0?Math.min(4,configured):4:0,
    acceptsVideo:mode==='video'&&supports('video'),
    maxVideoMb:Number.isFinite(videoLimit)&&videoLimit>0?Math.min(10,videoLimit):10,
    videoAccept:optionValues(form.video_accept).join(',')||'video/mp4,video/webm,video/quicktime',
    quote:model&&Number.isFinite(model.cost_points)&&model.cost_points>=0?model.cost_points:null,
  };
}

export function acceptsGenerationVideo(file:File,capabilities:ReturnType<typeof generationCapabilities>){
  const match=capabilities.videoAccept.split(',').some(value=>{
    const rule=value.trim().toLowerCase();
    return rule===file.type||rule==='video/*'&&file.type.startsWith('video/')||rule.startsWith('.')&&file.name.toLowerCase().endsWith(rule);
  });
  return capabilities.acceptsVideo&&match&&file.size<=capabilities.maxVideoMb*1024*1024;
}

export function supportedValue(current:string,options:string[]){
  return options.includes(current)?current:options[0]||'';
}

export function useGenerationModels(){
  const [models,setModels]=useState(()=>readAigcModels());
  useEffect(()=>{
    const refresh=()=>setModels(readAigcModels());
    const storage=(event:StorageEvent)=>{if(!event.key||event.key===systemStorageKey)refresh();};
    refresh();
    window.addEventListener('white-aigc-models',refresh);
    window.addEventListener('storage',storage);
    window.addEventListener('focus',refresh);
    return ()=>{
      window.removeEventListener('white-aigc-models',refresh);
      window.removeEventListener('storage',storage);
      window.removeEventListener('focus',refresh);
    };
  },[]);
  return models;
}
