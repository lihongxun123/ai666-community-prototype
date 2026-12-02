'use client';
import {useCallback,useLayoutEffect,useRef,useState,type MouseEvent} from 'react';
import type {BStore} from './b-prototype/store';
import {homeWorks} from './home-gallery';
import {normalizeContentCategory} from './c-prototype/content-categories';
import './home-browsing.css';

export function homeCategoryFeed(db:BStore, category:string) {
  const works=homeWorks(db);
  const available=new Set(works.map(work=>work.category));
  const selected=normalizeContentCategory(category);
  const filtered=category==='全部'?works:works.filter(work=>work.category===selected);
  return {available,filtered};
}

export function HomeCategories({mobile=false,categories,available,value,onChange,expanded,setExpanded,status}:{
  mobile?:boolean; categories:string[]; available:Set<string>; value:string; onChange:(name:string)=>void;
  expanded:boolean; setExpanded:(show:boolean)=>void; status:string;
}) {
  const primary=categories.filter(name=>name==='全部'||available.has(normalizeContentCategory(name))||name===value);
  const additional=categories.filter(name=>!primary.includes(name));
  const visible=expanded?[...primary,...additional]:primary;
  return <><nav aria-label="内容分类" data-native-scroll data-expanded={expanded}
    className={(mobile?'mh-categories':'hp-categories')+' home-content-categories'}>
    {visible.map(name=><button type="button" key={name} data-home-category={name} aria-pressed={name===value}
      className={name===value?'active':''} onClick={()=>onChange(name)}>{name}</button>)}
    {additional.length>0&&<button type="button" className="home-category-disclosure" aria-expanded={expanded}
      onClick={()=>setExpanded(!expanded)}>{expanded?'收起分类':'更多分类'}<span aria-hidden="true" className="home-category-chevron"/></button>}
  </nav><output className="home-filter-feedback" aria-atomic="true">{status}</output></>;
}

type HomeReturn={target:string; category:string; expanded:boolean; topicsLeft:number; scrollTop:number};

export function useHomeBrowsing(category:string,selectCategory:(name:string)=>void) {
  const root=useRef<HTMLDivElement>(null);
  const restored=useRef(false);
  const attachRoot=useCallback((element:HTMLDivElement|null)=>{root.current=element;},[]);
  const [expanded,setExpanded]=useState(false);

  function remember(event:MouseEvent<HTMLDivElement>) {
    if(!(event.target instanceof Element))return;
    const button=event.target.closest<HTMLElement>('[data-home-target]');
    const state=window.history.state||{};
    if(!button?.dataset.homeTarget) {
      if(state.cpHomeReturn)window.history.replaceState({...state,cpHomeReturn:undefined},'');
      return;
    }
    const entry:HomeReturn={target:button.dataset.homeTarget,category,expanded,
      topicsLeft:root.current?.querySelector('.mh-topics')?.scrollLeft||0,scrollTop:window.scrollY};
    window.history.replaceState({...state,cpHomeReturn:entry},'');
  }

  useLayoutEffect(()=>{
    const entry=window.history.state?.cpHomeReturn as HomeReturn|undefined;
    if(restored.current||!entry||!root.current)return;
    const frame=requestAnimationFrame(()=>{
      if(category!==entry.category){selectCategory(entry.category);return;}
      if(expanded!==entry.expanded){setExpanded(entry.expanded);return;}
      const container=root.current;
      if(!container)return;
      const topics=container.querySelector<HTMLElement>('.mh-topics');
      if(topics)topics.scrollLeft=entry.topicsLeft;
      const button=container.querySelector<HTMLElement>('[data-home-target="'+CSS.escape(entry.target)+'"]');
      const fallback=container.querySelector<HTMLElement>(entry.target.startsWith('topic?')?'.mh-topics-heading button,.hp-discovery nav button:last-child':'[data-home-category][aria-pressed="true"]');
      (button||fallback)?.focus({preventScroll:true});
      restored.current=true;
    });
    return ()=>cancelAnimationFrame(frame);
  },[category,expanded,selectCategory]);

  function resetCategory() {
    selectCategory('全部');
    setExpanded(false);
    const nav=root.current?.querySelector<HTMLElement>('.home-content-categories');
    if(nav){nav.scrollLeft=0;nav.querySelector<HTMLElement>('[data-home-category="全部"]')?.focus({preventScroll:true});}
  }
  return {attachRoot,remember,expanded,setExpanded,resetCategory};
}
