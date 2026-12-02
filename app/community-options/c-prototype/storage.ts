import type {GenerationOutput} from './generation-output';
import {currentAccountId,defaultAccountId,isAccountSessionActive,readActiveAccount} from '../active-account';
import {allSignIns} from '../sign-in';
import {pointAccount} from './point-account';
// Isolate review frames from each other and from the interactive prototype tab.
function prefix() {
  if (typeof window === 'undefined') return '';
  const q = new URLSearchParams(window.location.search);
  return q.get('embed') === '1'
    ? 'review:' + (q.get('reviewScope') || q.get('page') + ':' + q.get('state')) + ':'
    : '';
}

function accountPrefix(key:string){
  if(!key.startsWith('cp-'))return '';
  const account=currentAccountId();
  return account==='U-DEMO-101'?'':'account:'+account+':';
}
const crossPageKeys=new Set(['cp-tasks','cp-task','cp-shop-records','cp-registration-grant','cp-newcomer-awards','cp-newcomer-finished']);
function sharedPointKey(account:string,key:string){return 'white-account-points:'+prefix()+account+':'+key;}
function storedAccountItem(account:string,key:string){
  if(typeof window==='undefined')return null;
  try{return localStorage.getItem(sharedPointKey(account,key))||(account===currentAccountId()?sessionStorage.getItem(prefix()+accountPrefix(key)+key):null);}
  catch{return account===currentAccountId()?sessionStorage.getItem(prefix()+accountPrefix(key)+key):null;}
}
// Count only public reactions. Account-specific private records stay outside this read.
export function sessionLikeVotes(keys:string[]) {
  if(typeof window==='undefined')return 0;
  const scope=prefix(), votes=new Map<string,{order:number;on:boolean}>();
  for(const key of Object.keys(window.sessionStorage)){
    if(!key.startsWith(scope))continue;
    const match=/^(?:account:([^:]+):)?(cp-(?:work-liked|post-liked|like):.*)$/.exec(key.slice(scope.length));
    if(!match)continue;
    const order=keys.indexOf(match[2]);
    if(order<0)continue;
    const account=match[1]||defaultAccountId, previous=votes.get(account);
    if(!previous||order<previous.order)votes.set(account,{order,on:window.sessionStorage.getItem(key)==='1'});
  }
  return [...votes.values()].filter(vote=>vote.on).length;
}
export const prototypeStore = {
  getItem(key: string) {
    // Business prototypes are signed-in demos; explicit identity samples remain isolated.
    if(key==='cp-auth'&&typeof window!=='undefined'){
      if(!isAccountSessionActive())return null;
      const q=new URLSearchParams(window.location.search);
      if(q.get('page')!=='login'&&!['guest','login-expired'].includes(q.get('state')||''))return '1';
    }
    return typeof window === 'undefined'
      ? null
      : crossPageKeys.has(key)?storedAccountItem(currentAccountId(),key):window.sessionStorage.getItem(prefix()+accountPrefix(key)+key);
  },
  setItem(key: string, value: string) {
    if(typeof window==='undefined')return;
    window.sessionStorage.setItem(prefix()+accountPrefix(key)+key,value);
    if(crossPageKeys.has(key))try{localStorage.setItem(sharedPointKey(currentAccountId(),key),value);}catch{/* Current-tab record remains available. */}
  },
  removeItem(key: string) {
    if(typeof window==='undefined')return;
    window.sessionStorage.removeItem(prefix()+accountPrefix(key)+key);
    if(crossPageKeys.has(key))try{localStorage.removeItem(sharedPointKey(currentAccountId(),key));}catch{/* No local copy to remove. */}
  },
  get length() {
    if (typeof window === 'undefined') return 0;
    const p = prefix() + accountPrefix('cp-');
    return Object.keys(window.sessionStorage).filter((k) =>
      p ? k.startsWith(p) : !k.startsWith('review:')&&!k.startsWith('account:'),
    ).length;
  },
  key(index: number) {
    if (typeof window === 'undefined') return null;
    const p = prefix() + accountPrefix('cp-');
    const keys = Object.keys(window.sessionStorage).filter((k) =>
      p ? k.startsWith(p) : !k.startsWith('review:')&&!k.startsWith('account:'),
    );
    return keys[index]?.slice(p.length) || null;
  },
};

export function profileName(){return prototypeStore.getItem('cp-profile-name')||readActiveAccount()?.name||'社区成员';}
export function profileAvatar(){return prototypeStore.getItem('cp-profile-avatar')||(currentAccountId()===defaultAccountId?'/home-prototype/portrait.png':'');}
export function profileFanCount(){return currentAccountId()===defaultAccountId?36:0;}

export type Favorite = { target: string; title: string; type: string };
const initialFollowedAuthors=['林间','温白'];
export function followedAuthor(name:string){const value=prototypeStore.getItem('cp-following:'+name);return value===null?currentAccountId()===defaultAccountId&&initialFollowedAuthors.includes(name):value==='1';}
export function followedAuthors(){
  const names=new Set(currentAccountId()===defaultAccountId?initialFollowedAuthors:[]);
  for(let i=0;i<prototypeStore.length;i++){const key=prototypeStore.key(i);if(key?.startsWith('cp-following:'))names.add(key.slice('cp-following:'.length));}
  return [...names].filter(followedAuthor);
}
export function followingCount(){return (currentAccountId()===defaultAccountId?24-initialFollowedAuthors.length:0)+followedAuthors().length;}
export function setAuthorFollowing(name:string,following:boolean){prototypeStore.setItem('cp-following:'+name,following?'1':'0');window.dispatchEvent(new Event('cp-following-change'));}
export function subscribeAuthorFollowing(fn:()=>void){window.addEventListener('cp-following-change',fn);return()=>window.removeEventListener('cp-following-change',fn);}
function favoriteIdentity(target:string) {
  const [page,query='']=target.split('?');
  if(page!=='tutorial'&&page!=='work')return target;
  const params=new URLSearchParams(query);
  if(params.has('id')?params.get('id')!==page+'-1':params.get('item')!=='restore')return target;
  return page+'?item=restore';
}

export function getFavorites(): Favorite[] {
  try {
    const items:Favorite[]=JSON.parse(prototypeStore.getItem('cp-favorites') || '[]');
    const favorites=new Map<string,Favorite>();
    for(const item of items){
      const target=favoriteIdentity(item.target);
      if(!favorites.has(target))favorites.set(target,{...item,target});
    }
    return Array.from(favorites.values());
  } catch {
    return [];
  }
}
export function toggleFavorite(item: Favorite) {
  item={...item,target:favoriteIdentity(item.target)};
  const list = getFavorites(),
    exists = list.some((x) => x.target === item.target);
  prototypeStore.setItem(
    'cp-favorites',
    JSON.stringify(
      exists ? list.filter((x) => x.target !== item.target) : [item, ...list],
    ),
  );
  return !exists;
}
export function currentTarget({preserveState=false}={}) {
  if (typeof window === 'undefined') return '';
  const q = new URLSearchParams(window.location.search),
    page = q.get('page') || 'home';
  q.delete('page');
  if(!preserveState)q.delete('state');
  q.delete('embed');
  return page + (q.size ? '?' + q.toString() : '');
}

export type PrototypeTask={output?:GenerationOutput;referenceSet?:string;referenceCount?:number;model?:string;ratio?:string;demoFailure?:boolean;referenceName?:string;activityTask?:string;id?:string;status:string;createdAt?:number;completedAt?:number;item?:string;input?:string;purpose?:string;tone?:string;points?:number;settledPoints?:number;count?:number;activityCode?:string;activityName?:string};
export function taskHistory(account=currentAccountId()):PrototypeTask[] {
  try {const rows=JSON.parse(storedAccountItem(account,'cp-tasks')||'[]');if(Array.isArray(rows)&&rows.length){const settled=rows.map((t:PrototypeTask)=>t.item?.startsWith('light-') && ['queued','running'].includes(t.status) && Date.now()-(t.createdAt||Date.now())>4000 ? {...t,status:t.demoFailure?'failed':'completed',completedAt:t.demoFailure?undefined:(t.createdAt||Date.now())+4000}:t);if(account===currentAccountId()&&JSON.stringify(rows)!==JSON.stringify(settled))prototypeStore.setItem('cp-tasks',JSON.stringify(settled));return settled;}const old=JSON.parse(storedAccountItem(account,'cp-task')||'null');return old?[{...old,id:old.id||'task-'+String(old.createdAt||'legacy')}]:[];}catch{return [];}
}
export function readTask():PrototypeTask|null {
  try {
    const id=typeof window==='undefined'?null:new URLSearchParams(window.location.search).get('task');
    if(id)return taskHistory().find(t=>t.id===id)||null;
    const task=JSON.parse(prototypeStore.getItem('cp-task') || 'null') as PrototypeTask|null;
    return task?{...task,id:task.id||'task-'+String(task.createdAt||'legacy')}:null;
  } catch {return null;}
}
export function writeTask(task:PrototypeTask){
  const next={...task,id:task.id||'task-'+String(task.createdAt||Date.now())+'-'+Math.random().toString(36).slice(2,7)};
  const history=taskHistory(),index=history.findIndex(t=>t.id===next.id);
  if(index<0)history.unshift(next);else history[index]=next;
  prototypeStore.setItem('cp-tasks',JSON.stringify(history));
  prototypeStore.setItem('cp-task',JSON.stringify(next));
  if(typeof window!=='undefined')window.dispatchEvent(new Event('cp-task-change'));
}
export type ShopRecord = { id: string; productId?: string; siteId?: string; name: string; site: string; price: number; code: string; status: 'success' | 'pending' | 'failed'; createdAt: string };
export function shopRecords(account=currentAccountId()):ShopRecord[] {
  try { const rows = JSON.parse(storedAccountItem(account,'cp-shop-records')||'[]'); return Array.isArray(rows) ? rows : []; } catch { return []; }
}
type StoredSignIn={date:string;points:number;at?:number;expires?:number;streak?:number;week?:string;accountId?:string};
export function checkinRecords(account=currentAccountId()):StoredSignIn[]{
  const data:StoredSignIn[]=allSignIns().filter(row=>row.accountId===account);
  if(account!==currentAccountId())return data;
  try{
    const saved=prototypeStore.getItem('cp-checkins');
    const legacy=saved?JSON.parse(saved):prototypeStore.getItem('cp-checkin')==='done'?[{date:prototypeStore.getItem('cp-checkin-date')||'legacy',points:20}]:[];
    if(Array.isArray(legacy))for(const row of legacy){
      if(row&&typeof row.date==='string'&&Number.isFinite(row.points)&&row.points>=0&&!data.some(item=>item.date===row.date))data.push(row);
    }
  }catch{/* Preserve already saved signing records. */}
  return data;
}
type NewcomerAward={code:string;title:string;points:number;at:number;expires:number};
export function newcomerAwards(account=currentAccountId()):NewcomerAward[]{
  try{return JSON.parse(storedAccountItem(account,'cp-newcomer-awards')||'[]');}catch{return [];}
}
export function firstRegistrationGrant(account=currentAccountId()){try{return JSON.parse(storedAccountItem(account,'cp-registration-grant')||'null') as {at:number;expires:number}|null;}catch{return null;}}
export function newcomerIncomplete(){return !prototypeStore.getItem('cp-newcomer-finished')&&(prototypeStore.getItem('cp-newcomer-incomplete')==='1'||Boolean(firstRegistrationGrant()));}
export function pointBalance(){return pointAccount().balance;}
export function subscribePointsChange(refresh:()=>void){
  const events=['storage','white-accounts','white-checkins','community-membership-updated','cp-task-change','bp-operations-change','popstate','focus'];
  events.forEach(event=>window.addEventListener(event,refresh));
  return ()=>events.forEach(event=>window.removeEventListener(event,refresh));
}
