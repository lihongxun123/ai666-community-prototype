'use client';
import {readPublishedEventConfigs} from '../b-prototype/retained-event-config';
import {membership} from '../membership/state';
import {newcomerAwards,newcomerIncomplete,prototypeStore} from './storage';
import {currentAccountId} from '../active-account';
import {recordInviteStage} from '../invite-rewards';
import {advanceGrowth} from './growth-progress';

export function finishNewcomerAction(code:string){
  if(!newcomerIncomplete())return;
  const campaign=readPublishedEventConfigs().find(c=>c.code==='newbie_task'&&c.status==='进行中');
  const task=campaign?.tasks.find(t=>t.task_code===code);
  if(!campaign||!task||task.reward_dispatch_mode!=='realtime')return;
  const earned=newcomerAwards();
  if(earned.some(row=>row.code===code))return;
  const now=Date.now();
  earned.push({code,title:task.name,points:membership.reward(task.reward_points,'task'),at:now,expires:now+task.expire_days*86400000});
  prototypeStore.setItem('cp-newcomer-awards',JSON.stringify(earned));
  if(campaign.tasks.every(t=>earned.some(row=>row.code===t.task_code))){
    prototypeStore.setItem('cp-newcomer-incomplete','0');
    prototypeStore.setItem('cp-newcomer-finished',String(now));
  }
  window.dispatchEvent(new Event('cp-task-change'));
}

export function recordGrowthAction(event:string,subject:string,account=currentAccountId()){
  if(!account)return;
  advanceGrowth(event,subject,account);
  if(event==='interaction.favorite'||event==='interaction.like_or_comment')recordInviteStage(account,'interact');
}
