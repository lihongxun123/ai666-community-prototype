'use client';
import {useSyncExternalStore} from 'react';
import {prototypeStore,sessionLikeVotes} from './storage';

function likeKeys(kind:string,target:string):string[] {
  const [page,search]=target.split('?');
  const params=new URLSearchParams(search);
  const item=params.get('item');
  const legacy='cp-like:'+kind+':'+(item||target);
  if(page==='post'){
    const id=params.get('id')||(item==='restore'?'post-1':'post-'+(item||'restore'));
    const sample=id==='post-1'?'restore':id.replace(/^post-/,'');
    return [...new Set(['cp-post-liked:'+id,legacy,'cp-like:'+id+':post?id='+id,'cp-like:'+id+':'+sample,'cp-like:post:'+sample,'cp-like:post:post?id='+id])];
  }
  if(page!=='work')return [legacy];
  if(params.has('owned'))return ['cp-work-liked:owned:'+params.get('owned')];
  const id=params.get('id')||(item==='restore'?'work-1':'work-'+(item||'restore'));
  const sample=id==='work-1'?'restore':id.replace(/^work-/,'');
  const idTarget='work?id='+encodeURIComponent(id);
  // Older detail views used the kind (sometimes the full record id) and either the item or URL.
  return ['cp-work-liked:'+id,'cp-like:'+id+':'+idTarget,'cp-like:'+id+':'+sample,'cp-like:work:'+sample,'cp-like:work:'+idTarget];
}
export function subscribeContentLikes(listener:()=>void) {
  window.addEventListener('cp-content-like-change',listener);
  return ()=>window.removeEventListener('cp-content-like-change',listener);
}
export function useContentLiked(kind:string,target:string) {
  return useSyncExternalStore(subscribeContentLikes,()=>{
    for(const key of likeKeys(kind,target)){
      const saved=prototypeStore.getItem(key);
      if(saved!==null)return saved==='1';
    }
    return false;
  },()=>false);
}
export function setContentLiked(kind:string,target:string,liked:boolean) {
  prototypeStore.setItem(likeKeys(kind,target)[0],liked?'1':'0');
  window.dispatchEvent(new Event('cp-content-like-change'));
}
export function localPublicLikeVotes(kind:string,target:string) {
  return sessionLikeVotes(likeKeys(kind,target));
}
export function useLocalPublicLikeVotes(kind:string,target:string) {
  return useSyncExternalStore(subscribeContentLikes,()=>localPublicLikeVotes(kind,target),()=>0);
}
export function displayedLikes(baseline:number|string|undefined,liked:number|boolean) {
  if(baseline===undefined||baseline==='')return undefined;
  if(typeof baseline==='number')return baseline+Number(liked);
  return /^\d+$/.test(baseline)?Number(baseline)+Number(liked):baseline;
}
