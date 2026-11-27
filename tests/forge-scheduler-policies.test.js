import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 compareForgePurposes,compareForgeResponse,compareForgeStarvation,compareLateDeadline,compareShortJobs,
 feedbackQueueTrace,runFeedbackQueue,runForgePurpose,runForgeResponse,runForgeShare,
 runForgeStarvation,runForgeTimer,runForgeTimerQueue,runLateDeadline,runShortWork,shareForgeTime,
} from '../src/forge-scheduler-policies.js';

test('round robin admits both arriving jobs early by delaying a long running job',()=>{
 const [first,round]=compareForgeResponse();
 assert.deepEqual(first.response,[0,4,5]);
 assert.deepEqual(round.response,[0,0,1]);
 assert.deepEqual(round.order.slice(0,3),['A','B','C']);
 assert.deepEqual([first.finished.A,round.finished.A],[5,7]);
});

test('shortest remaining work reaches the minimum total turnaround over all possible schedules',()=>{
 const arrivals=[0,1,2],memo=new Map();
 const best=(time,remaining)=>{
  if(!remaining.some(Boolean))return 0;
  const key=[time,...remaining].join(',');
  if(memo.has(key))return memo.get(key);
  const ready=remaining.flatMap((work,index)=>work && arrivals[index]<=time?[index]:[]);
  // Once every job has arrived, idling can only increase completion times.
  const choices=time<2?[...ready,null]:ready;
  const work=choices.map(index=>{
   const next=[...remaining];
   if(index!==null)next[index]--;
   return ready.length+best(time+1,next);
  });
  const value=Math.min(...work);
  memo.set(key,value);
  return value;
 };
 const results=compareShortJobs();
 assert.deepEqual(results.map(result=>result.total),[29,22,31]);
 assert.equal(results[1].total,best(0,[8,4,2]));
});

test('feedback queues charge use across two device waits and demote after allotment',()=>{
 const charged=feedbackQueueTrace(0).filter(slot=>slot.id==='B');
 assert.deepEqual(charged.map(slot=>[slot.time,slot.before,slot.after]),[[1,1,1],[4,1,0],[8,0,0]]);
 assert.deepEqual(feedbackQueueTrace(1).filter(slot=>slot.id==='B').map(slot=>slot.before),[1,1,1]);
 assert.ok(feedbackQueueTrace(2).every(slot=>slot.before===0));
});

test('aging clears the waiting repair while a proportional share distributes capacity by weight',()=>{
 const [fixed,aging]=compareForgeStarvation();
 assert.equal(fixed.lowDone,false);
 assert.equal(aging.lowDone,true);
 assert.equal(aging.history[2],'low');
 assert.equal(aging.backlog,1);
 assert.deepEqual(shareForgeTime(),['A','B','B','B','A','B','B','B']);
});

test('an earlier timer reprograms the only hardware timer and simultaneous timers share an interrupt',()=>{
 assert.deepEqual(runForgeTimerQueue(0).alerts,[
  {time:2,ids:['C']},{time:3,ids:['A']},{time:7,ids:['B','D']},
 ]);
 assert.equal(runForgeTimerQueue(1).ok,false);
 assert.equal(runForgeTimerQueue(2).ok,false);
});

test('meeting a deadline and improving first response can require different schedules',()=>{
 const [deadline,round]=compareForgePurposes();
 assert.deepEqual(deadline.finished,{A:3,B:5});
 assert.equal(deadline.first.B,3);
 assert.equal(round.finished.A,5);
 assert.equal(round.first.B,1);
 const [late,preempted]=compareLateDeadline();
 assert.equal(late.onTime,false);
 assert.equal(late.finished.B,6);
 assert.equal(preempted.onTime,true);
 assert.deepEqual(preempted.finished,{A:6,B:2});
});

test('all nine operations reject wrong schedules and incomplete selections',()=>{
 const stages=newEntrances['forge-scheduler-policies'].scenarios;
 const trials=[runForgeResponse,runShortWork,runFeedbackQueue,runForgeStarvation,runForgeShare,
  runForgeTimer,choice=>runForgePurpose(choice,0),choice=>runForgePurpose(choice,1),runLateDeadline];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([1,2]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[1,1,0,1,1,0,0,1,1][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
