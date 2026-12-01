'use client';
import {useEffect,useRef,useState} from 'react';
import ReactMarkdown from 'react-markdown';
import {publishedAnnouncements} from '../b-prototype/announcement-management';

export function AnnouncementInbox(){
  const [rows,setRows]=useState(publishedAnnouncements),[id,setId]=useState('');
  const selected=rows.find(r=>r.id===id),dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const refresh=()=>setRows(publishedAnnouncements());window.addEventListener('storage',refresh);window.addEventListener('white-announcements',refresh);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('white-announcements',refresh);};},[]);
  useEffect(()=>{if(selected)dialog.current?.showModal();else dialog.current?.close();},[selected]);
  return <><div className="message-list">{rows.map(r=><button className="message-row" key={r.id} onClick={()=>setId(r.id)}><span><strong>{r.name}</strong><small>{r.summary}</small><time>{r.publishedAt||r.date}</time></span></button>)}{!rows.length&&<p className="message-empty">暂无已发布公告</p>}</div><dialog className="cw-notice-dialog" ref={dialog} onCancel={()=>setId('')} aria-labelledby="announcement-title">{selected&&<><header><h2 id="announcement-title">{selected.name}</h2><button onClick={()=>setId('')} aria-label="关闭公告">×</button></header><ReactMarkdown>{selected.body}</ReactMarkdown></>}</dialog></>;
}
