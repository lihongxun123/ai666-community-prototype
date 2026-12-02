export function commentTargetId(target:string){
  const [page,raw]=target.split('?');
  const query=new URLSearchParams(raw||'');
  const id=query.get('id')||query.get('owned'),item=query.get('item');
  if(id)return id;
  return page==='work'?item&&item!=='restore'?'work-'+item:'work-1':page==='post'?item&&item!=='restore'?item:'post-1':page==='tutorial'?'tutorial-'+(!item||item==='restore'?'1':item):target;
}

export function sameCommentTarget(recordId:string,subject:string) {
  return recordId===subject||(subject==='tutorial-1'&&recordId==='tutorial-restore');
}
