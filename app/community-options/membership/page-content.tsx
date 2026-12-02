'use client';
import {useEffect, useRef, useState} from 'react';
import {membership} from './state';
import {memberArt} from './art';
import {mountMemberPage} from './consumer';
import {mountMemberAdmin} from './management';
import {pointBalance} from '../c-prototype/storage';
import markup from './surfaces.json';
import './appearance.css';
import './admin.css';
import './membership.css';

export function MemberPage({go,admin=false}:{go:(target:string)=>void;admin?:boolean}) {
  const ref=useRef<HTMLDivElement>(null);
  const navigate=useRef(go);
  navigate.current=go;
  useEffect(()=>{
    const host=ref.current;
    if(!host)return;
    const surface=document.createElement('section');
    surface.className=admin?'white-member-admin':'white-member membership-page';
    if(admin) surface.setAttribute('data-membership-admin','');
    surface.innerHTML=admin?markup.admin:markup.shop;
    host.replaceChildren(surface);
    const options=new URLSearchParams(location.search);
    if(!admin){
      const cases=surface.querySelector<HTMLElement>('.membership-cases');
      if(cases)cases.hidden=options.get('review')!=='1';
    }
    const dispose=admin?mountMemberAdmin(surface):mountMemberPage(surface,(p:string)=>navigate.current(p),pointBalance);
    return ()=>{dispose?.();host.replaceChildren();};
  },[admin]);
  return <div ref={ref}/>;
}

export function membershipDestination(source:string,returnTo:string,required?:number){
  const query=new URLSearchParams({source,returnTo});
  if(required!==undefined)query.set('required',String(required));
  return 'membership?'+query;
}

export function MembershipIdentity({go,avatarSrc,avatarInitial,growthLevel,editable=false}:{go:(target:string)=>void;avatarSrc:string;avatarInitial:string;growthLevel:string;editable?:boolean}){
  const [,refresh]=useState(0);
  const avatar=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const change=()=>refresh(n=>n+1);
    window.addEventListener('community-membership-updated',change);
    window.addEventListener('storage',change);
    return ()=>{window.removeEventListener('community-membership-updated',change);window.removeEventListener('storage',change);};
  },[]);
  const tier=membership.activeTier();
  const {plans,user}=membership.read();
  const plan=plans.find((p:{id:string})=>p.id===tier);
  useEffect(()=>{if(avatar.current&&plan)memberArt.dress(avatar.current,plan.appearance||plan.id,user.wearFrame,user.wear,true);},[plan?.id,plan?.appearance,user.wear,user.wearFrame]);
  return <section className="member-identity">
    <span ref={avatar} className="member-art-avatar" aria-hidden="true">{avatarSrc?<img src={avatarSrc} alt=""/>:<span className="member-identity-initial">{avatarInitial}</span>}</span>
    <div><strong>{plan?plan.name+'会员':'社区会员'}</strong><small>{plan?'有效期至 '+String(user.expiresAt).slice(0,10):'查看会员权益与装扮'}</small><small className="member-identity-level">成长等级 · {growthLevel||'暂未同步'}</small></div>
    <button onClick={()=>go(membershipDestination('profile','mine'))}>{plan?'管理会员':'查看权益'} ›</button>
    {editable&&plan&&<fieldset><legend>佩戴装扮</legend><label><input type="checkbox" checked={user.wearFrame} onChange={()=>membership.toggleFrame()}/>头像框</label><label><input type="checkbox" checked={user.wear} onChange={()=>membership.toggleWear()}/>动态挂件</label></fieldset>}
  </section>;
}
