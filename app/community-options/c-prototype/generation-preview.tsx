import {useState} from 'react';
import type {PrototypeTask} from './storage';
import {noOutputTitle,noOutputDetail,taskOutput} from './generation-output';
import './generation-preview.css';

export function GenerationPreview({task}:{task:PrototypeTask}) {
  const output=taskOutput(task);
  const [unavailable,setUnavailable]=useState('');
  if(!output) return <div className="generation-no-output"><strong>{noOutputTitle}</strong><p>{noOutputDetail}</p></div>;
  if(output.kind!=='text'&&unavailable===output.src) return <div className="generation-no-output"><strong>暂时无法预览这份{output.kind==='video'?'视频':'图片'}</strong><p>提示词和参数仍可查看。你可以返回后再试。</p></div>;
  if(output.kind==='image') return <img src={output.src} alt={output.description} onError={()=>setUnavailable(output.src)}/>;
  if(output.kind==='video') return <video src={output.src} onError={()=>setUnavailable(output.src)} aria-label={output.description} controls playsInline>{output.captions&&<track kind="captions" src={output.captions} srcLang="zh" label="中文"/>}</video>;
  return <div className="generation-text-output">{output.text}</div>;
}

export function GenerationDownload({task}:{task:PrototypeTask}) {
  const output=taskOutput(task);
  if(!output) return null;
  const href=output.kind==='text'?'data:text/plain;charset=utf-8,'+encodeURIComponent(output.text):output.src;
  return <a href={href} download={output.kind==='text'?'剧本.txt':true}>下载</a>;
}
