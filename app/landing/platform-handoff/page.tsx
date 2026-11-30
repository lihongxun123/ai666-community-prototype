'use client';
import {useSyncExternalStore} from 'react';
import {CanvasHandoff} from '../../community-options/c-prototype/canvas-handoff';

export default function PlatformHandoff(){
  const search=useSyncExternalStore(()=>()=>{},()=>location.search,()=>'');
  const q=new URLSearchParams(search);
  const device=q.get('device')||'mobile';
  const go=(target:string)=>{
    const [page,raw]=target.split('?'),query=new URLSearchParams(raw);
    query.set('page',page);query.set('device',device);
    location.assign('/community-options/c-prototype?'+query);
  };
  return <CanvasHandoff inbound state={q.get('state')||'normal'} go={go}/>;
}
