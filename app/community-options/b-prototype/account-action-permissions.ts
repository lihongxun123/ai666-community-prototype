export const userAccountActions={
  send:'user-list:notification-send',
  history:'user-list:notification-view',
  merge:'user-list:account-merge',
};

// The query selects a limited role for product walkthroughs.
export function allowsDemoAdminAction(action:string,state='normal'):boolean {
  if(['no-permission','permission-denied','readonly','read-only'].includes(state))return false;
  if(typeof window==='undefined')return true;
  const allowed=new URLSearchParams(location.search).get('permission');
  return allowed===null||allowed.split(',').map(code=>code.trim()).includes(action);
}
