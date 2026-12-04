import {switchingReplay} from './switching-path.js';

// One output channel; each send occupies exactly one minute in this model.
export const queueScenes=[
 [['A',0],['B',0]],
 [['A',0],['B',1]],
 [['A',0],['B',0],['C',0]],
 [['A',0],['B',3]]
];
export const queueComparisonCases=[
 {
  pattern:'sparse',title:'A村とB村が交互に届ける',
  prompt:'両方の村が4分以内に2通ずつ送るには、どちらの回線を使いますか？',
  options:{circuit:'A村専用の回線',shared:'両方の村で共有する回線',either:'どちらでも送れる'},
  answer:'shared',
  explanation:'共有ならB村も空いた時間に送れます。専用回線は、A村の伝言が来ない時間もB村に貸しません。'
 },
 {
  pattern:'busy',title:'毎分、両方の村から届く',
  prompt:'A村の伝言はすぐに送信を始めたい。一方、B村もこの回線を使いたい。2つの方式で両方の希望を満たせますか？',
  options:{circuit:'専用にすると、4分の間にB村も送れる',shared:'共有にすると、A村の伝言はすべて待たずに送信を始める',tradeoff:'専用ではB村が送れず、共有ではA村の伝言も待つ'},
  answer:'tradeoff',
  explanation:'専用回線ではA村は待ちませんが、B村は使えません。到着順で共有すると毎分2通のうち1通しか送れず、4分後に4通が待っています。'
 }
];

export function queueComparison(pattern,minutes){
 if(!Number.isInteger(minutes)||minutes<0||minutes>4)throw new RangeError('比較は0分から4分までです。');
 const reserved=switchingReplay('circuit',pattern,Array(minutes).fill('tick'));
 const sharedHistory=[];
 let shared=switchingReplay('packet',pattern,sharedHistory);
 for(let i=0;i<minutes;i++){
  sharedHistory.push(shared.available[0].who);
  shared=switchingReplay('packet',pattern,sharedHistory);
 }
 return {reserved,shared};
}

export function replayQueue(history){
 if(!Array.isArray(history))return null;
 let scene=0,time=0,sent=[],waits=[],results=[],comparison=0,minutes=0;
 for(const action of history){
  if(typeof action!=='string')return null;
  const tasks=queueScenes[scene];
  if(!tasks){
   const current=queueComparisonCases[comparison];
   if(!current)return null;
   if(minutes<4&&action==='switch:tick'){minutes++;continue;}
   if(minutes===4&&action===`switch:${current.answer}`){comparison++;minutes=0;continue;}
   return null;
  }
  const pending=tasks.filter(([id,arrival])=>!sent.includes(id)&&arrival<=time);
  if(action==='wait'){
   if(pending.length)return null;
   time++;continue;
  }
  const first=pending[0];if(!first||action!==`send:${first[0]}`)return null;
  waits.push([first[0],time-first[1]]);sent.push(first[0]);time++;
  if(sent.length===tasks.length){results.push(waits);scene++;time=0;sent=[];waits=[];}
 }
 const tasks=queueScenes[scene]??[],pending=tasks.filter(([id,arrival])=>!sent.includes(id)&&arrival<=time);
 return {scene,time,sent,waits,results,pending:pending.map(([id])=>id),comparison,minutes,done:comparison===queueComparisonCases.length};
}
