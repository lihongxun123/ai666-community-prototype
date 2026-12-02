'use client';

export const defaultAccountId = 'U-DEMO-101';
export const accountsStorageKey = 'research-b-platform-v1';
const sessionKey = 'white-account-session';
const accountPattern = /^U-DEMO-\d+$/;

export type AccountPointBatch = { id: string; points: number; expires: string; kind: string };
export type AccountBinding = { id: string; type: string; group: string; label: string };
export type AccountAssets = {
  assets: Record<string, number>;
  bindings: AccountBinding[];
  newcomer: number;
  origins: string[];
};
export type DemoAccount = {
  receivedLikes?: number;
  id: string;
  name: string;
  status: string;
  kind: string;
  points: number;
  createdAt?: number;
  mergedInto?: string;
  mergedAt?: string;
  sessionVersion?: number;
  mergeHoldings?: AccountAssets;
  pointBatches?: AccountPointBatch[];
  ledger?: Array<{id:string;kind:string;change:number;expires:string;date:string;publicReason?:string;remaining?:number;beforeBalance?:number;afterBalance?:number}>;
};

export function demoAccountFixtures(): DemoAccount[] {
  return Array.from({length:28},(_,i)=>{
    const id=`U-DEMO-${100+i}`,points=i===1?100:100+i*7;
    return {
      id,name:i===1?'林间':['林间','鹿与光','云上旅人','编辑部'][i%4],points,
      status:i===3?'冻结':i===6?'限制登录':i===8?'删除':'正常',kind:i%7===0?'官方账号':'普通用户',
      ledger:[{id:`LP-${id}-OPEN`,change:points,kind:'初始演示余额',expires:'2026-12-05 10:20:00',date:'2026-10-05 10:20:00'}],
    };
  });
}
export function readAccountRecord(id: string): DemoAccount | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const store = JSON.parse(window.localStorage.getItem(accountsStorageKey) || '{}');
    if (Array.isArray(store.users)) return store.users.find((user: DemoAccount) => user.id === id)||demoAccountFixtures().find(user=>user.id===id);
  } catch {
    // Keep the static sample usable when browser storage is unavailable.
  }
  return demoAccountFixtures().find(user=>user.id===id);
}
export function createDemoCommunityAccount(id: string) {
  if (!accountPattern.test(id) || readAccountRecord(id)) return false;
  const raw = JSON.parse(localStorage.getItem(accountsStorageKey) || '{}');
  const users = Array.isArray(raw.users) ? raw.users : demoAccountFixtures();
  const user: DemoAccount = {id, name: '新用户', kind: '普通用户', status: '正常', points: 0, createdAt: Date.now(), ledger: []};
  localStorage.setItem(accountsStorageKey, JSON.stringify({...raw, users: [...users, user]}));
  return true;
}
function queryAccount() {
  if (typeof window === 'undefined') return null;
  const requested = new URLSearchParams(location.search).get('reader');
  return requested && accountPattern.test(requested) ? requested : null;
}
function sessionAccount(): { id: string; version: number; signedOut?: boolean } | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
  } catch {
    return null;
  }
}
export function currentAccountId(): string {
  return queryAccount() || sessionAccount()?.id || defaultAccountId;
}
export function readActiveAccount(): DemoAccount | undefined {
  return readAccountRecord(currentAccountId());
}
export function isAccountSessionActive(): boolean {
  if (typeof window === 'undefined') return true;
  const id = currentAccountId();
  const account = readAccountRecord(id);
  const session = sessionAccount();
  const state = new URLSearchParams(location.search).get('state');
  if (['guest', 'login-expired'].includes(state || '') || account?.mergedInto || (account && (account.status!=='正常'||account.kind!=='普通用户'))) return false;
  if (session?.id === id && session.signedOut) return false;
  return !(account?.sessionVersion && (session?.id !== id || session.version !== account.sessionVersion));
}
export function startAccountSession(id: string) {
  if (!accountPattern.test(id)) throw Error('请选择演示账号');
  const account = readAccountRecord(id);
  if (account?.mergedInto) throw Error('此登录方式已停用，请使用保留的登录方式或联系运营找回。');
  if (account && (account.status!=='正常'||account.kind!=='普通用户')) throw Error('此账号暂不可登录，请联系运营核对账号状态。');
  sessionStorage.setItem(sessionKey, JSON.stringify({id, version:account?.sessionVersion || 0}));
  for(const key of Object.keys(sessionStorage)){
    if(key.startsWith('dismiss-notice:'+id+':'))sessionStorage.removeItem(key);
  }
  const url=new URL(location.href);
  if(url.searchParams.has('reader')&&url.searchParams.get('reader')!==id){
    url.searchParams.set('reader',id);
    history.replaceState(history.state,'',url);
  }
  window.dispatchEvent(new Event('white-accounts'));
}
export function endAccountSession() {
  const id = currentAccountId();
  sessionStorage.setItem(sessionKey, JSON.stringify({id,version:readAccountRecord(id)?.sessionVersion || 0,signedOut:true}));
  window.dispatchEvent(new Event('white-accounts'));
}
export function subscribeAccount(change: () => void) {
  const events = ['white-accounts','storage','popstate'];
  events.forEach(event=>window.addEventListener(event,change));
  return ()=>events.forEach(event=>window.removeEventListener(event,change));
}

export function retainedAccountFor(source:string):DemoAccount|undefined {
  let current=readAccountRecord(source);
  const seen=new Set<string>();
  while(current?.mergedInto){
    if(seen.has(current.id))return undefined;
    seen.add(current.id);
    current=readAccountRecord(current.mergedInto);
  }
  return current;
}
export function demoBindingAccount(source: string, type: string): string {
  const target=retainedAccountFor(source);
  if(!target?.mergeHoldings)return source;
  const bindingId = (type==='手机号'?'phone-':type==='微信'?'wx-':'makenow-')+source;
  if (target?.status==='正常' && target.mergeHoldings?.bindings.some(binding=>binding.id===bindingId)) return target.id;
  throw Error('此登录方式已停用，请使用保留的登录方式或联系运营找回。');
}
