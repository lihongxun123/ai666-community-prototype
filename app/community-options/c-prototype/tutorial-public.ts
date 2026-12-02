import type {Content} from '../b-prototype/store';

export type TutorialMaterialKind='skin'|'fabric'|'edge'|'brief'|'form'|'facts';
export type TutorialCard={id:string;title:string;cover:string;material?:TutorialMaterialKind;author?:string;topic:string;views:number;summary?:string;sections:string[][];target?:string};
export const tutorialRecordId=(item:string)=>item.startsWith('tutorial-')?item:'tutorial-'+(item==='restore'?'1':item);
export const tutorialImage=(cover:string)=>/^(\/|https?:|blob:|data:)/.test(cover)?cover:'/home-prototype/'+cover+'.png';

const originalNumberedBody = [
  '## 目标','保留真实细节，完成一次自然的旧照修复。','','### 准备','- 保留原图副本','- 使用电脑端工具检查细节','',
  '### 方法','先处理划痕，再检查人物五官。','','|检查项|通过条件|','|---|---|','|人物细节|没有过度磨皮|','',
  '```text','修复划痕，保留原有纹理和人物细节','```',
].join('\n');

function originalNumberedLesson(record:Content) {
  const match=/^tutorial-(\d+)$/.exec(record.id), draft=record.public;
  if(!match || !draft || record.revision!==1 || record.category!=='电商营销')return false;
  const block=draft.body[0];
  return draft.title==='旧照片修复：从观察破损到复查 · '+match[1]
    && draft.author==='多元拾光编辑部' && draft.cover==='/home-prototype/restore.png'
    && draft.summary==='保留原图，逐处处理损伤，最后检查真实细节。'
    && draft.body.length===1 && block?.type==='Markdown' && block.text===originalNumberedBody;
}

export function publicTutorialRows(records:Content[],samples:TutorialCard[]):TutorialCard[]{
  const represented=new Set(samples.map(t=>tutorialRecordId(t.id)));
  function publishedCard(record:Content,id:string):TutorialCard {
    const d=record.public!;
    return {id,title:d.title,author:d.author,cover:d.cover,summary:d.summary,topic:record.category||d.source||'创作教程',views:0,sections:[],target:'tutorial?id='+record.id};
  }
  const rows=samples.flatMap(t=>{
    const record=records.find(r=>r.kind==='tutorial' && r.id===tutorialRecordId(t.id));
    if(!record)return t.id==='restore'?[]:[{...t,author:t.author||'多元拾光官方',target:'tutorial?item='+t.id}];
    return record.publicStatus==='公开' && record.public?[publishedCard(record,t.id)]:[];
  });
  for(const r of records){
    if(r.kind!=='tutorial'||represented.has(r.id)||r.publicStatus!=='公开'||!r.public||r.samplePlaceholder||originalNumberedLesson(r))continue;
    rows.push(publishedCard(r,r.id));
  }
  return rows;
}
