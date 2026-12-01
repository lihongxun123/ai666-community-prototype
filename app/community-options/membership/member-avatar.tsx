'use client';
import {useEffect, useRef, useSyncExternalStore} from 'react';
import {membership} from './state';
import {memberArt} from './art';
import './appearance.css';

function subscribe(change:()=>void){
  window.addEventListener('community-membership-updated',change);
  window.addEventListener('storage',change);
  return ()=>{window.removeEventListener('community-membership-updated',change);window.removeEventListener('storage',change);};
}
function appearance(){
  const tier=membership.activeTier();
  if(!tier)return '';
  const {plans,user}=membership.read();
  const plan=plans.find((p:{id:string})=>p.id===tier);
  return plan?JSON.stringify([plan.name,plan.appearance||tier,user.wearFrame,user.wear]):'';
}
export function MemberAvatar({src,large=false,badge=false}:{src:string;large?:boolean;badge?:boolean}){
  const raw=useSyncExternalStore(subscribe,appearance,()=>'');
  const [name,skin,frame,charm]=raw?JSON.parse(raw):['','month',false,false];
  const node=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    if(node.current)memberArt.dress(node.current,skin,frame,charm,!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  },[skin,frame,charm]);
  return <span className={'member-public-avatar'+(large?' member-public-large':'')}>
    <span ref={node} className="member-art-avatar"><img src={src} alt=""/></span>
    {badge&&name&&<small className="member-public-badge">{name}会员</small>}
  </span>;
}
