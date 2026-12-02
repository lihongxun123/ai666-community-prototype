'use client';
import {prototypeStore} from './storage';

type Reference={url:string;name?:string};
type Saved={file:Blob;name:string}|Reference;
type Draft={images:Saved[];video:Saved|null};
const key='cp-member-return-media';
function openDrafts():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('white-creation-reference-drafts',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function operate<T>(mode:IDBTransactionMode,action:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
  const db=await openDrafts();
  return new Promise((resolve,reject)=>{
    const transaction=db.transaction('drafts',mode);
    const request=action(transaction.objectStore('drafts'));
    transaction.oncomplete=()=>{db.close();resolve(request.result);};
    transaction.onabort=()=>{db.close();reject(transaction.error);};
  });
}
async function saveReference(ref:Reference):Promise<Saved>{
  if(!ref.url.startsWith('blob:'))return ref;
  const source=await fetch(ref.url);
  if(!source.ok)throw new Error('reference is unavailable');
  return {file:await source.blob(),name:ref.name||'参考图'};
}
export async function saveMemberReturnMedia(images:Reference[],video:Reference|null=null){
  const old=prototypeStore.getItem(key);
  if(!images.some(i=>i.url.startsWith('blob:'))&&!video?.url.startsWith('blob:')){
    if(old){await operate('readwrite',store=>store.delete(old));prototypeStore.removeItem(key);}
    return;
  }
  const id=old||crypto.randomUUID();
  const draft:Draft={images:await Promise.all(images.map(saveReference)),video:video?await saveReference(video):null};
  await operate('readwrite',store=>store.put(draft,id));
  prototypeStore.setItem(key,id);
}
export async function restoreMemberReturnMedia(accept:(images:Reference[],video:Reference|null)=>boolean){
  const id=prototypeStore.getItem(key);
  if(!id)return;
  const draft=await operate<Draft|undefined>('readonly',store=>store.get(id));
  if(!draft||prototypeStore.getItem(key)!==id)return;
  const urls:string[]=[];
  function materialize(item:Saved):Reference{
    if(!('file' in item))return item;
    const url=URL.createObjectURL(item.file);
    urls.push(url);
    return {url,name:item.name};
  }
  const images=draft.images.map(materialize),video=draft.video?materialize(draft.video):null;
  if(!accept(images,video)){urls.forEach(url=>URL.revokeObjectURL(url));return;}
  prototypeStore.removeItem(key);
  await operate('readwrite',store=>store.delete(id));
}

// Keep reusable template references out of the task ledger, which is also copied
// to sessionStorage. Uploaded blob URLs remain valid only in their live editor.
const templateImages=new Map<string,Reference[]>();
export function rememberTaskImages(images:Reference[]) {
  if(!images.length)return undefined;
  const id='generation-images:'+crypto.randomUUID();
  templateImages.set(id,images);
  void operate('readwrite',store=>store.put(images,id)).catch(()=>{});
  return id;
}
export async function taskImages(id?:string):Promise<Reference[]> {
  if(!id?.startsWith('generation-images:'))return [];
  const cached=templateImages.get(id);
  if(cached)return cached;
  try {
    const images=await operate<Reference[]|undefined>('readonly',store=>store.get(id))||[];
    templateImages.set(id,images);
    return images;
  } catch { return []; }
}
