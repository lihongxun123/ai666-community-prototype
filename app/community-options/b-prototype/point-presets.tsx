'use client';
import {useState} from 'react';
import {Button,Input,InputNumber,Modal,Select,Space} from 'antd';
type Preset={id:string;reason:string;points:number;direction:string};
const key='white-points-presets';
function read():Preset[]{const s=localStorage.getItem(key);return s?JSON.parse(s):[{id:'event',reason:'活动投稿奖励',points:100,direction:'add'},{id:'adjust',reason:'积分发放更正',points:10,direction:'deduct'}];}
export function PointPresets({direction,apply}:{direction:string;apply:(p:{points:number;reason:string})=>void}){
 const [all,setAll]=useState(read),[open,setOpen]=useState(false),[reason,setReason]=useState(''),[points,setPoints]=useState(10),[error,setError]=useState('');
 const list=all.filter(p=>p.direction===direction);
 const save=(next:Preset[])=>{localStorage.setItem(key,JSON.stringify(next));setAll(next);};
 return <div className="cw-preset"><Space wrap><Select aria-label="常用积分模板" placeholder="选择常用模板" value={null} style={{minWidth:180}} options={list.map(p=>({value:p.id,label:p.reason+' · '+p.points+' 分'}))} onChange={id=>{const p=list.find(x=>x.id===id);if(p)apply({points:p.points,reason:p.reason});}}/><Button onClick={()=>setOpen(true)}>管理模板</Button></Space>
 <Modal open={open} title={(direction==='deduct'?'扣分':'加分')+'常用模板'} onCancel={()=>setOpen(false)} footer={<Button onClick={()=>setOpen(false)}>完成</Button>}>
 {list.map((p,i)=><p key={p.id}>{p.reason} · {p.points} 分　<Button size="small" disabled={!i} onClick={()=>{const next=[...all],a=next.indexOf(p),b=next.indexOf(list[i-1]);[next[a],next[b]]=[next[b],next[a]];save(next);}}>上移</Button> <Button size="small" onClick={()=>save(all.filter(x=>x.id!==p.id))}>移除</Button></p>)}
 <Space wrap><Input aria-label="模板原因" placeholder="常用原因" value={reason} onChange={e=>setReason(e.target.value)}/><InputNumber aria-label="模板分值" min={1} precision={0} value={points} onChange={v=>setPoints(v||0)}/><Button onClick={()=>{if(!reason.trim()||points<1){setError('请填写原因和正整数分值');return;}save([...all,{id:crypto.randomUUID(),reason:reason.trim(),points,direction}]);setReason('');setError('');}}>添加模板</Button></Space>{error&&<p role="alert">{error}</p>}
 </Modal></div>;
}
