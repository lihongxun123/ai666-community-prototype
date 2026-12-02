import {useSyncExternalStore} from 'react';
import {readAccountRecord,subscribeAccount} from '../active-account';
import type {AdminContent} from '../b-prototype/content-model';
import type {Content} from '../b-prototype/store';
import {canonicalAuthorId,samePublicAuthor,type PublicIdentity} from './public-author';
import {discoverableWorks} from './public-work-catalog';
import {publicPostRows,postTarget,postMetrics} from './content-data';
import {hiddenPublicTarget} from './content-visibility';
import {localPublicLikeVotes,subscribeContentLikes} from './content-likes';

export function visibleAuthorContent(who:PublicIdentity,records:Content[],managed:AdminContent[]) {
  const sources=new Map(records.map(record=>[record.id,record]));
  const postSources=new Map(managed.filter(r=>r.kind==='post').map(r=>[r.id,r]));
  const works=discoverableWorks(records).filter(work=>{
    const sourceId=new URLSearchParams(work.target?.split('?')[1]).get('id')||'';
    return samePublicAuthor(who,work.author,sources.get(sourceId)?.adminWork?.authorId);
  });
  const posts=publicPostRows(records).filter(post=>!hiddenPublicTarget(postTarget(post.id))&&samePublicAuthor(who,post.author,postSources.get(post.id)?.authorId));
  return {works,posts};
}
function subscribeStats(notify:()=>void) {
  const stopLikes=subscribeContentLikes(notify),stopAccount=subscribeAccount(notify);
  return ()=>{stopLikes();stopAccount();};
}
export function useReceivedLikes(who:PublicIdentity,visible:ReturnType<typeof visibleAuthorContent>,managed:AdminContent[]) {
  return useSyncExternalStore(subscribeStats,()=>{
    const id=canonicalAuthorId(who.name,who.account),stored=id?readAccountRecord(id)?.receivedLikes:undefined;
    let known=0,localVotes=0;
    const add=(n:number|string|undefined,kind:string,target:string)=>{
      const count=typeof n==='string'&&/^\d+$/.test(n)?Number(n):n;
      if(typeof count==='number'&&Number.isSafeInteger(count)&&count>=0)known+=count;
      localVotes+=localPublicLikeVotes(kind,target);
    };
    for(const work of visible.works)add(work.likes,'work',work.target||'work?item='+work.id);
    for(const post of visible.posts)add(postMetrics(post.id,managed)?.likes,'post',postTarget(post.id));
    if(typeof stored==='number'&&Number.isSafeInteger(stored)&&stored>=0)return (stored+localVotes).toLocaleString('zh-CN');
    return known+localVotes>0?'≥'+(known+localVotes).toLocaleString('zh-CN'):'未同步';
  },()=>'未同步');
}
export function receivedLikesDescription(value:string) {
  return value.startsWith('≥')?'已知公开作品和帖子至少收到 '+value.slice(1)+' 个赞，完整统计尚未同步。':value==='未同步'?'完整获赞统计尚未同步。':'账号获赞统计';
}
