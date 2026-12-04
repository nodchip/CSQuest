import {newSharingTrial,sharingStep} from './evaluation-sharing.js';

export function sharingJourneyReason(kind,trial,action){
 if(action==='start')return '道具はすでに動いています。もう一度始めると、どの足し算の途中か分からなくなります。';
 if(!trial.started)return 'まだ道具を動かしていないので、3を足す作業も始まっていません。先に「足し算を始める」を押します。';
 if(action==='use')return '3はもう2回足してあります。さらに足すと、合計が6から9に変わります。';
 if(trial.uses<2&&!trial.finished)return `いま3を足したのは${trial.uses}回です。3＋3の答えを出すには、あと${2-trial.uses}回足します。`;
 return {
  value:'道具を動かす前に3を一度計算しました。その答えを二回使うので、合計は6になり、3を求め直す必要はありません。',
  name:'3を求める手順だけを渡し、答えの控えは残しません。二回足すときに一回ずつ計算するので、合計は6、3を求めたのは二回です。',
  need:'一回目の足し算で求めた3を控えておくと、二回目で計算し直さずに使えます。合計は6で、3を求めたのは一回です。',
 }[kind];
}

export function replaySharingJourney(kind,history){
 if(!['value','name','need'].includes(kind)||!Array.isArray(history)||history.length>4)return null;
 let trial=newSharingTrial();
 for(const action of history){
  if(!['start','use','return'].includes(action)||trial.finished)return null;
  const next=sharingStep(`${kind}-twice`,trial,action);if(next.history.length!==trial.history.length+1)return null;trial=next;
 }
 return {trial,done:trial.finished};
}
export function advanceSharingJourney(kind,history,action){const p=replaySharingJourney(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replaySharingJourney(kind,next)?next:null;}
