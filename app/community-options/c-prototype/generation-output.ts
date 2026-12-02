import type {PrototypeTask} from './storage';

export type GenerationOutput =
  | {kind:'image';src:string;description:string}
  | {kind:'video';src:string;description:string;captions?:string}
  | {kind:'text';text:string};

export const coastScript=[
  '把清晨，留给一束光',
  '第一幕 · 海边小镇 / 清晨',
  '薄雾慢慢散开，主角背着相机走过安静的街道。镜头跟随脚步，掠过窗台上的花与微微晃动的门牌。',
  '第二幕 · 旧码头 / 日出',
  '第一束光落在翻开的相册上。她抬起相机，又轻轻放下。',
  '“有些风景，记住就好。”',
].join('\n\n');

export function generationReady(task:PrototypeTask|null|undefined) {
  return Boolean(task && ['completed','success','partial'].includes(task.status));
}

// An input prompt or reference image is never evidence of a generated output.
export function taskOutput(task:PrototypeTask | null) {
  const result=task?.output;
  if (!task || !generationReady(task) || !result || task.item!=='light-'+result.kind) return null;
  if (result.kind==='text') return typeof result.text==='string' && result.text.trim() ? result : null;
  if(typeof result.src!=='string')return null;
  const src=result.src;
  const valid=/^https?:\/\//i.test(src) || /^\/(?!\/)/.test(src) || src.startsWith('data:'+result.kind+'/');
  return valid?result:null;
}

export function generationDraft(task:PrototypeTask) {
  const output=taskOutput(task);
  return {
    taskId:task.id,
    kind:task.item?.replace('light-','')||'image',
    prompt:task.input||'',
    model:task.model,
    title:task.input?.trim().split('\n')[0].slice(0,40)||'',
    image:output?.kind==='image'?output.src:undefined,
    video:output?.kind==='video'?output.src:undefined,
    text:output?.kind==='text'?output.text:undefined,
  };
}

export const noOutputTitle='这条记录没有生成文件';
export const noOutputDetail='提示词和参数已保存，可继续调整或带入作品草稿。';

export function reusableReference(url:unknown):url is string {
  return typeof url==='string' && (url.startsWith('/home-prototype/') || /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,/i.test(url));
}
