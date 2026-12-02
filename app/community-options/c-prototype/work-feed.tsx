"use client";
/* oxlint-disable next/no-img-element -- Public works can include uploaded images. */
import {useLayoutEffect, useRef, useState} from 'react';
import {useB} from '../b-prototype/store';
import {publicWorkRows} from './public-work-rows';
import {SearchHighlight} from './search-highlight';
import {hiddenPublicTarget} from './content-visibility';
import {displayedLikes,useLocalPublicLikeVotes} from './content-likes';
import '../content-card-tokens.css';
import './work-feed.css';

export const workRatios:Record<string,string>={girl:'9/16',cat:'1/1',perfume:'4/3',portrait:'3/4',anime:'4/3',sea:'16/9',cup:'4/3',underwater:'9/16',interior:'4/3',dog:'4/5',restore:'4/3',letter:'4/5',writing:'4/3',headphones:'1/1',tram:'4/3'};
export const summerLetterBody='海风穿过街角，晒热的石板路渐渐安静下来。我们把一天的好心情留在落日里，等下一次相遇。';
export type FeedWork={id:string;title:string;author:string;avatar?:string;image?:string;likes?:string|number;type?:string;ratio?:string;target?:string;summary?:string};

function WorkCard({work,go,query}:{work:FeedWork;go:(target:string)=>void;query:string}){
  const [failed,setFailed]=useState('');
  const target=work.target||'work?item='+work.id;
  const liked=useLocalPublicLikeVotes('work',target);
  const likes=displayedLikes(work.likes,liked);
  const text=work.type==='文字';
  const cover=work.image??('/home-prototype/'+work.id+'.png');
  const sample=cover.match(/^\/home-prototype\/([\w-]+)\.png$/)?.[1];
  const ratio=work.ratio||workRatios[sample||work.id]||'4/3';
  const excerpt=work.id==='letter'?summerLetterBody:work.summary;
  return <button className={'wf-card feed-work'+(text?' wf-text':'')} type="button" aria-label={'查看作品：'+work.title} onClick={()=>go(target)}>
    {text
      ? <span className="wf-poem"><small>文字</small><strong><SearchHighlight text={work.title} query={query}/></strong>{excerpt&&<span className="wf-excerpt"><SearchHighlight text={excerpt} query={query}/></span>}</span>
      : <span className="wf-media">
          {cover&&failed!==cover
            ? <img src={cover} alt="" style={{aspectRatio:'auto '+ratio}} onError={()=>setFailed(cover)}/>
            : <span className="wf-missing">封面暂不可用</span>}
          {work.type==='视频'&&<span className="wf-video">视频</span>}
        </span>}
    <span className="wf-caption">
      {!text&&<strong><SearchHighlight text={work.title} query={query}/></strong>}
      {query&&!text&&work.summary&&<span className="search-match-summary"><SearchHighlight text={work.summary} query={query}/></span>}
      <span className="wf-credit"><span className="wf-author">{work.author}</span>{likes!==undefined&&<span className="wf-likes" aria-label={likes+' 人喜欢'}><img className="wf-heart" src="/home-prototype/icons/heart-line.svg" alt=""/>{likes}</span>}</span>
    </span>
  </button>;
}

export function WorkFeed({items,go,searchQuery=''}:{items:FeedWork[];go:(target:string)=>void;searchQuery?:string}){
  const db=useB();
  const grid=useRef<HTMLDivElement>(null);
  const rows=publicWorkRows(db.records,items,false).filter(w=>!hiddenPublicTarget(w.target||'work?item='+w.id));
  // Position cards in publication order; each photo and excerpt keeps its intrinsic height.
  useLayoutEffect(()=>{
    const element=grid.current;
    if(!element||typeof ResizeObserver==='undefined')return;
    element.dataset.masonry='true';
    const cards=Array.from(element.children) as HTMLElement[];
    let pending=0;
    function measure(){
      const spans=cards.map(card=>'span '+Math.ceil(card.getBoundingClientRect().height+16));
      cards.forEach((card,index)=>{
        if(card.style.gridRowEnd!==spans[index])card.style.gridRowEnd=spans[index];
      });
    }
    const observer=new ResizeObserver(()=>{
      cancelAnimationFrame(pending);
      pending=requestAnimationFrame(measure);
    });
    measure();
    cards.forEach(card=>observer.observe(card));
    return ()=>{observer.disconnect();cancelAnimationFrame(pending);};
  },[rows.map(row=>row.target||row.id).join('|')]);
  return <div className="wf-grid works-feed" ref={grid}>{rows.map(work=><WorkCard key={work.id} work={work} go={go} query={searchQuery}/>)}</div>;
}
