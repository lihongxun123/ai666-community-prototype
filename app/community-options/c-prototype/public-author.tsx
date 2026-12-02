/* oxlint-disable next/no-img-element -- Public portraits may be local uploads. */
import {defaultAccountId} from '../active-account';
import type {Content} from '../b-prototype/store';

// Generated demo accounts without a personal picture use their own initial.
export function publicAuthorPhoto(name:string,records:Content[],account?:string|null) {
  const uploaded=records.find(record=>record.kind==='work'&&record.publicStatus==='公开'&&
    record.public&&samePublicAuthor({name,account},record.public.author,record.adminWork?.authorId)&&record.adminWork?.avatar&&record.adminWork.avatar!=='/home-prototype/restore.png'
  )?.adminWork?.avatar;
  return uploaded||(canonicalAuthorId(name,account)===defaultAccountId?'/home-prototype/portrait.png':'');
}

export function AuthorPortrait({name,photo}:{name:string;photo?:string}) {
  return photo?<img className="byline-photo" src={photo} alt=""/>:
    <span className="byline-initial" aria-hidden="true">{name==='多元拾光编辑部'?'拾':name.slice(0,1)}</span>;
}

export type PublicIdentity={account?:string|null;name:string};

// The original public restoration project and the personal demo reference the same author.
export function canonicalAuthorId(name:string,id?:string|null) {
  if(id==='user-1003'||(!id&&name==='林间'))return defaultAccountId;
  return id||undefined;
}
export function publicAuthorTarget(name:string,id?:string) {
  const query=new URLSearchParams({name});
  if(id)query.set('account',canonicalAuthorId(name,id)!);
  return 'author?'+query.toString();
}
export function samePublicAuthor(who:PublicIdentity,name:string,sourceId?:string) {
  const account=canonicalAuthorId(who.name,who.account);
  const owner=canonicalAuthorId(name,sourceId);
  if(account)return account===owner;
  // A legacy nickname route can show its original bylines. Independently identified
  // accounts with the same nickname need an explicit account route.
  return who.name===name && !sourceId?.startsWith('U-DEMO-');
}
