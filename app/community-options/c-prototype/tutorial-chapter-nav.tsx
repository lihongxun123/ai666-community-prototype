'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';
import './tutorial-chapter-nav.css';

type Chapter={id:string;title:string};
const chapterTop=108;

export function TutorialChapterNav({chapters, sidebar=false, children}: {
  chapters:Chapter[];
  sidebar?:boolean;
  children?:ReactNode;
}) {
  const [current,setCurrent]=useState(-1);
  const disclosure=useRef<HTMLDetailsElement>(null);

  useEffect(()=>{
    if(!chapters.length)return;
    let frame=0;
    const update=()=>{
      frame=0;
      let last=-1;
      chapters.forEach(({id},index)=>{
        const heading=document.getElementById(id);
        if(heading&&heading.getBoundingClientRect().top<=chapterTop+12)last=index;
      });
      setCurrent(last);
    };
    const observe=()=>{
      if(!frame)frame=requestAnimationFrame(update);
    };
    observe();
    window.addEventListener('scroll',observe,{passive:true,capture:true});
    window.addEventListener('resize',observe,{passive:true});
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',observe,true);
      window.removeEventListener('resize',observe);
    };
  },[chapters]);

  const show=(chapter:Chapter)=>{
    if(disclosure.current)disclosure.current.open=false;
    requestAnimationFrame(()=>{
      const target=document.getElementById(chapter.id);
      if(!target)return;
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
      window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-chapterTop,behavior});
    });
  };
  const links=chapters.map((chapter,index)=><button key={chapter.id} type="button"
    aria-current={current===index?'location':undefined} onClick={()=>show(chapter)}>
    <span>{String(index+1).padStart(2,'0')}</span><strong>{chapter.title}</strong>
  </button>);

  if(sidebar)return <nav className="td-directory tutorial-chapter-sidebar" aria-label="教程目录">
    <strong>本篇目录</strong>{links}{children}
  </nav>;
  if(!chapters.length)return null;
  return <details className="tutorial-chapter-nav" ref={disclosure}>
    <summary>
      <strong>目录</strong>
      <span>{current<0?`${chapters.length} 节`:`${current+1}/${chapters.length} · ${chapters[current]?.title||''}`}</span>
    </summary>
    <nav aria-label="教程目录">{links}</nav>
  </details>;
}
