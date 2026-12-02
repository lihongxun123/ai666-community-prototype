import type {Content} from '../b-prototype/store';
import {contentMediaSrc} from './content-data';
import type {FeedWork} from './work-feed';

function publicRow(record:Content,fallback?:FeedWork):FeedWork {
  const draft=record.public!;
  const work=record.adminWork;
  return {
    ...fallback,
    id:fallback?.id||record.id,
    title:draft.title,
    author:draft.author,
    image:draft.cover?contentMediaSrc(draft.cover):(work?'':fallback?.image),
    target:'work?id='+encodeURIComponent(record.id),
    type:work?.mediaType==='文本'?'文字':work?.mediaType||fallback?.type,
    ratio:work?.coverRatio?.replace(':','/')||fallback?.ratio,
    summary:work?.textBody||draft.summary||fallback?.summary,
    likes:work?work.metrics?.likes:fallback?.likes,
  };
}

export function publicWorkRows(records:Content[],items:FeedWork[],includeNew=true):FeedWork[]{
  const works=new Map(records.filter(record=>record.kind==='work').map(record=>[record.id,record]));
  const included=new Set<string>();
  const result:FeedWork[]=[];
  for(const item of items){
    const params=new URLSearchParams(item.target?.split('?')[1]||'');
    const id=params.get('id')||'work-'+(item.id==='restore'?'1':item.id);
    included.add(id);
    const record=works.get(id);
    if(!record)result.push(item);
    else if(record.publicStatus==='公开'&&record.public)result.push(publicRow(record,item));
  }
  if(!includeNew)return result;
  for(const record of works.values()){
    if(!included.has(record.id)&&record.publicStatus==='公开'&&record.public&&record.adminWork)result.push(publicRow(record));
  }
  const publicationTime=(item:FeedWork)=>{
    const id=new URLSearchParams(item.target?.split('?')[1]||'').get('id');
    return id?Date.parse(works.get(id)?.firstPublishedAt||'')||0:0;
  };
  return result.sort((a,b)=>publicationTime(b)-publicationTime(a));
}
