'use client';
import {useSyncExternalStore} from 'react';
import {readOperations,publicOperationRows,type OpRow} from '../b-prototype/operations-model';
import {contentMediaSrc} from './content-data';
import type { BStore } from '../b-prototype/store';
const subscribeTopics=(notify:()=>void)=>{window.addEventListener('bp-operations-change',notify);window.addEventListener('storage',notify);return()=>{window.removeEventListener('bp-operations-change',notify);window.removeEventListener('storage',notify);};};
const topicsSnapshot=()=>JSON.stringify(publicOperationRows(readOperations().rows.topics).filter(r=>r.status==='已发布'&&r.published!==false).sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id)));
export function useHomeTopics(contentDB:BStore){
 const topicData=useSyncExternalStore(subscribeTopics,topicsSnapshot,()=> '[]');
 const published=contentDB.records.filter(r=>r.publicStatus==='公开'&&r.public);
 return (JSON.parse(topicData) as OpRow[])
  .map(topic => {
    const refs = new Set(Array.isArray(topic.refs) ? topic.refs : []);
    const contents = published.filter(record => refs.has(record.id));
    const configured = typeof topic.cover === 'string' ? topic.cover : '';
    const cover = configured || contents.find(record => record.public?.cover)?.public?.cover;
    return {id:topic.id, title:topic.name, category:topic.name, image:cover ? contentMediaSrc(cover) : '', count:contents.length};
  })
  .filter(topic => topic.count > 0)
  .filter(topic => topic.id !== 'tp-restore' || published.some(record => record.id === 'tutorial-1'))
  .filter(topic => topic.id !== 'tp-writing' || published.some(record => record.id === 'app-1'))
  .slice(0,4);
}
