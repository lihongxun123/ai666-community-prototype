'use client';
import {useSyncExternalStore} from 'react';
import {currentAccountId,defaultAccountId,isAccountSessionActive,subscribeAccount} from './active-account';

export type Recipient={id:string;name:string;readAt:string};
export type Delivery={id:string;title:string;body:string;at:string;recipients:Recipient[]};
const key='white-targeted-deliveries-v1';
export const defaultReader=defaultAccountId;

function storageKey(){
  if(typeof window==='undefined')return key;
  const query=new URLSearchParams(location.search);
  return query.get('embed')==='1'?key+':review:'+(query.get('reviewScope')||query.get('page')+':'+query.get('state')):key;
}
const snapshot=()=>typeof window==='undefined'?'[]':localStorage.getItem(storageKey())||'[]';
export function readDeliveries():Delivery[]{return JSON.parse(snapshot());}
function listen(fn:()=>void){window.addEventListener('white-deliveries',fn);window.addEventListener('storage',fn);return()=>{window.removeEventListener('white-deliveries',fn);window.removeEventListener('storage',fn);};}
export function useDeliveries():Delivery[]{return JSON.parse(useSyncExternalStore(listen,snapshot,()=>'[]'));}
export function currentReader(){
  if(typeof window==='undefined')return '';
  return new URLSearchParams(location.search).get('page')!=='login'&&isAccountSessionActive()?currentAccountId():'';
}
export function useCurrentReader(){return useSyncExternalStore(subscribeAccount,currentReader,()=>'');}
function write(rows:Delivery[]){localStorage.setItem(storageKey(),JSON.stringify(rows));window.dispatchEvent(new Event('white-deliveries'));}
type UserRow={id:string;name:string;kind:string;status:string};
export const eligible=(user:UserRow)=>user.kind==='普通用户'&&user.status==='正常';
export function sendDelivery(id:string,title:string,body:string,ids:string[],users:UserRow[]){
  const selected=[...new Set(ids)];title=title.trim();body=body.trim();
  if(!title||[...title].length>50||!body||[...body].length>2000)throw new Error('请填写 1–50 字的标题和 1–2,000 字的正文');
  const rows=readDeliveries(),old=rows.find(row=>row.id===id);
  if(old){if(old.title!==title||old.body!==body||old.recipients.map(r=>r.id).sort().join()!==[...selected].sort().join())throw new Error('收件人或内容已变更，请重新预览');return old;}
  const recipients=selected.map(uid=>users.find(u=>u.id===uid));
  if(!recipients.length||recipients.length>50||recipients.some(u=>!u||!eligible(u)))throw new Error('请重新核对收件人，每批可发送给 1–50 位正常普通用户');
  const row={id,title,body,at:new Date().toISOString(),recipients:recipients.map(user=>({id:user!.id,name:user!.name,readAt:''}))};write([row,...rows]);return row;
}
export function markDeliveryRead(ids:string[],reader=currentReader()){
  const rows=readDeliveries(),at=new Date().toISOString();let changed=false;
  for(const d of rows)if(ids.includes(d.id))for(const r of d.recipients)if(r.id===reader&&!r.readAt){r.readAt=at;changed=true;}
  if(changed)write(rows);
}
export function inboxFor(rows:Delivery[],reader=currentReader()){return rows.filter(d=>d.recipients.some(r=>r.id===reader));}
export function unreadFor(row:Delivery,reader=currentReader()){return row.recipients.some(r=>r.id===reader&&!r.readAt);}
