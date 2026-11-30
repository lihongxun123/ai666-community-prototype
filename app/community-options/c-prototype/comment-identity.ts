export function commentTargetId(target:string){
  const [page,raw]=target.split('?');
  const query=new URLSearchParams(raw||'');
  const id=query.get('id')||query.get('owned'),item=query.get('item');
  if(id)return id;
  return page==='work'?item&&item!=='restore'?'work-'+item:'work-1':page==='post'?item&&item!=='restore'?item:'post-1':page==='tutorial'?'tutorial-'+(item||'1'):target;
}
