const prototype='/community-options/c-prototype';
export function shareLink(target:string){
  const [kind,raw]=target.split('?');if(!['work','post'].includes(kind))return location.origin+prototype+'?page='+target.replace('?','&');
  const q=new URLSearchParams(raw),id=q.get('id')||q.get('item')||'restore';
  const url=new URL('/share/shareIndex',location.origin);url.searchParams.set(kind+'_no',id);return url.href;
}
