'use client';
import {useState} from 'react';
import {Alert,App,Button,Drawer,Input,Modal,Radio,Select,Space,Table,Tag} from 'antd';
import {eligible,sendDelivery,useDeliveries} from '../targeted-notices';
import {previewMerge,type MergePlan} from './account-merge';
import type {ManagedUser} from './user-management';

export function DeliveryHistory({filter=''}:{filter?:string}){
  const all=useDeliveries(),[query,setQuery]=useState(filter);
  return <section className="cw-admin-history"><h2>通知发送记录</h2><Input.Search aria-label="查询收件人" placeholder="按收件人编号或昵称查找" value={query} onChange={e=>setQuery(e.target.value)} allowClear/>
    <Table size="small" rowKey="id" pagination={{pageSize:8}} locale={{emptyText:'暂无发送记录'}} dataSource={all.filter(d=>d.recipients.some(r=>(r.id+' '+r.name).includes(query.trim())))} columns={[
      {title:'标题',dataIndex:'title'},{title:'操作人',render:()=>'内容运营'},{title:'发送时间',render:(_,r)=>new Date(r.at).toLocaleString('zh-CN')},{title:'标记已读 / 收件人',render:(_,r)=>r.recipients.filter(u=>u.readAt).length+' / '+r.recipients.length}
    ]} expandable={{expandedRowRender:d=><div><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{d.body}</p>{d.recipients.map(r=><p key={r.id}>{r.name} · {r.id}　<Tag color={r.readAt?'green':'default'}>{r.readAt?'已标记已读':'未读'}</Tag>{r.readAt&&new Date(r.readAt).toLocaleString('zh-CN')}</p>)}</div>}}/>
  </section>;
}
export type UserAction={mode:'send'|'merge'|'history';ids:string[]};
export function UserDeliveryActions({action,users,reload,merge,close}:{action:UserAction;users:ManagedUser[];reload:()=>ManagedUser[];merge:(p:MergePlan)=>void;close:()=>void}){
  const {message}=App.useApp();
  const [ids,setIds]=useState(action.ids),[keep,setKeep]=useState(action.ids[0]||''),[bindings,setBindings]=useState<Record<string,string>>({});
  const [title,setTitle]=useState(''),[body,setBody]=useState(''),[review,setReview]=useState(false),[plan,setPlan]=useState<MergePlan|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const [request]=useState(()=>crypto.randomUUID());
  if(action.mode==='history')return <Drawer open title="通知记录" width={780} onClose={close}><DeliveryHistory filter={action.ids[0]}/></Drawer>;
  const isMerge=action.mode==='merge';
  const selected=users.filter(u=>ids.includes(u.id));
  const preview=()=>{try{
    if(isMerge)setPlan(previewMerge(reload(),ids,keep,bindings));
    else if(!ids.length||ids.length>50||selected.some(u=>!eligible(u))||!title.trim()||[...title.trim()].length>50||!body.trim()||[...body.trim()].length>2000)throw Error('请核对收件人、标题和正文');
    setReview(true);setError('');
  }catch(e){setError((e as Error).message);}};
  const confirm=async()=>{if(busy)return;setBusy(true);
    const commit=()=>{if(isMerge&&plan)merge(plan);else sendDelivery(request,title,body,ids,reload());};
    try{if(navigator.locks)await navigator.locks.request(isMerge?'white-merge':'white-notices',commit);else commit();message.success(isMerge?'账号已合并':'通知已存入收件人的消息中心');close();}
    catch(e){setError((e as Error).message);setReview(false);setPlan(null);}finally{setBusy(false);}};
  const changeIds=(next:string[])=>{setIds(next);if(!next.includes(keep))setKeep(next[0]||'');setReview(false);setPlan(null);};
  return <Modal open width={590} title={isMerge?'合并账号':review?'核对通知后发送':'发送定向通知'} onCancel={close} footer={<Space><Button onClick={review?()=>{setReview(false);setPlan(null);}:close}>{review?'返回修改':'取消'}</Button><Button type="primary" danger={isMerge&&review} loading={busy} disabled={!!plan?.blockers.length} onClick={review?confirm:preview}>{isMerge?(review?'确认合并':'预览合并结果'):(review?'确认发送':'预览通知')}</Button></Space>}>
    <div className="cw-operation-form">
    {error&&<Alert type="error" showIcon title={error}/>}
    {!review?<><label>选择{isMerge?'账号':'收件人'}<Select aria-label="选择账号" mode="multiple" showSearch optionFilterProp="label" value={ids} options={users.filter(u=>isMerge?u.kind==='普通用户'&&!u.mergedInto:eligible(u)).map(u=>({value:u.id,label:u.name+' · '+u.id}))} onChange={changeIds}/></label>
      {isMerge?<label>保留账号<Select aria-label="保留账号" value={keep||undefined} options={selected.map(u=>({value:u.id,label:u.name+' · '+u.id}))} onChange={setKeep}/></label>:<><label>通知标题<Input value={title} onChange={e=>setTitle(e.target.value)} placeholder="1–50 字"/></label><label>通知正文<Input.TextArea value={body} rows={5} onChange={e=>setBody(e.target.value)} placeholder="1–2,000 字，保留换行"/></label></>}
      </>:isMerge&&plan?<><strong>保留 {plan.keep}，其余账号将停用</strong><p>合并后可用 {plan.points} 积分，已扣除重复新人奖励 {plan.duplicate} 积分。</p><p>{Object.entries(plan.assets).map(([label,n])=>label+' '+n).join('　')}</p>
      <details><summary>积分到期日与活动权益</summary>{Object.entries(plan.expiries).map(([day,n])=><p key={day}>{day} · {n} 积分</p>)}<p>新人奖励保留一份，已有积分保留原有效期。</p></details>
      {Object.entries(plan.bindings).map(([kind,items])=><Radio.Group key={kind} value={plan.chosen[kind]} onChange={e=>{const next={...plan.chosen,[kind]:e.target.value};setBindings(next);setPlan(previewMerge(reload(),ids,keep,next));}}><strong>{kind}　</strong>{items.map(b=><Radio key={b.id} value={b.id}>{b.label}</Radio>)}</Radio.Group>)}
      {plan.blockers.map(reason=><Alert key={reason} title={reason} type="warning"/>)}{plan.related.length>0&&<Button onClick={()=>changeIds([...ids,...plan.related])}>加入关联账号</Button>}</>:<><p>收件人 {selected.length} 位 · {selected.map(u=>u.name+'（'+u.id+'）').join('、')}</p><h3>{title.trim()}</h3><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{body.trim()}</p></>}
    </div>
  </Modal>;
}
