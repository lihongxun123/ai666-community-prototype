'use client';
import {useEffect,useRef,useState} from 'react';
import {currentReader,inboxFor,markDeliveryRead,unreadFor,useDeliveries,type Delivery} from '../targeted-notices';
import {prototypeStore} from './storage';
import './discovery.css';

export function FullNotice({row,close}:{row:Delivery;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=dialog.current;el?.showModal();return()=>el?.close();},[]);
  return <dialog ref={dialog} className="cw-notice-dialog" aria-labelledby="target-notice-title" onCancel={close}>
    <header><h2 id="target-notice-title">{row.title}</h2><button aria-label="关闭通知" onClick={close}>×</button></header>
    <time>{new Date(row.at).toLocaleString('zh-CN')}</time><p>{row.body}</p>
  </dialog>;
}
export function TargetedReminder({page,go}:{page:string;go:(p:string)=>void}){
  const rows=inboxFor(useDeliveries()),reader=currentReader();
  const [hidden,setHidden]=useState<string[]>([]);
  if(page==='notifications'||prototypeStore.getItem('cp-auth')!=='1')return null;
  const row=rows.find(d=>unreadFor(d)&&!hidden.includes(d.id)&&!prototypeStore.getItem('dismiss-notice:'+reader+':'+d.id));
  if(!row)return null;
  return <aside aria-label="新通知" className="cw-reminder"><div><small>系统通知</small><strong>{row.title}</strong></div><button onClick={()=>go('notifications?notice='+encodeURIComponent(row.id)+'&reader='+reader)}>查看全文</button><button aria-label="关闭提醒" onClick={()=>{prototypeStore.setItem('dismiss-notice:'+reader+':'+row.id,'1');setHidden([...hidden,row.id]);}}>×</button></aside>;
}
export function TargetedInbox({tab,empty}:{tab:string;empty:boolean}){
  const rows=inboxFor(useDeliveries());
  const initial=typeof window==='undefined'?null:new URLSearchParams(location.search).get('notice');
  const [opened,setOpened]=useState<string|null>(initial),[limit,setLimit]=useState(10),[failure,setFailure]=useState('');
  const row=rows.find(d=>d.id===opened);
  useEffect(()=>{if(row&&unreadFor(row))try{markDeliveryRead([row.id]);}catch{setFailure('已读状态保存失败，可重新打开通知。');}},[row?.id]);
  if(empty||tab==='互动')return null;
  return <>{rows.slice(0,limit).map(d=><button key={d.id} className={'message-row '+(unreadFor(d)?'is-unread':'is-read')} onClick={()=>setOpened(d.id)}><span><strong>{d.title}</strong><small>{d.body.slice(0,85)}</small><time>{new Date(d.at).toLocaleString('zh-CN')}</time></span>{unreadFor(d)&&<i className="message-dot" aria-label="未读"/>}</button>)}{limit<rows.length&&<button onClick={()=>setLimit(limit+10)}>查看更多通知</button>}{failure&&<p role="alert">{failure}</p>}{row&&<FullNotice row={row} close={()=>{setOpened(null);const url=new URL(location.href);url.searchParams.delete('notice');history.replaceState(history.state,'',url);}}/>}</>;
}
