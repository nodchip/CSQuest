import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {energyScheduleTrace} from '../src/energy-schedule.js';
import {
 forgePeriodicStarts,forgePriorityDelay,forgeRealtimeSchedules,forgeResponseBounds,forgeWorkDemand,
 runForgeAdmission,runForgeDrift,runForgeEnergy,runForgePriorityDelay,runForgeRealtimeEvidence,
 runForgeRealtimeKind,runForgeRealtimePolicy,runForgeResponseBound,
} from '../src/forge-realtime-energy.js';

test('the average and the number of missed deadlines answer different questions',()=>{
 const evidence=runForgeRealtimeEvidence([2]);
 assert.match(evidence.lines[0],/平均 2 刻、期限超過 1 回/);
 assert.match(evidence.lines[1],/平均 3 刻、期限超過 0 回/);
 assert.equal(runForgeRealtimeEvidence([1]).ok,false);
});

test('deadline ordering meets feasible requirements and overload rules out all schedules',()=>{
 const [fixed,earliest]=forgeRealtimeSchedules();
 assert.deepEqual(fixed.misses,[{id:'b',release:0,deadline:6,remaining:1}]);
 assert.deepEqual(earliest.misses,[]);
 assert.deepEqual(forgeWorkDemand(),{window:12,requirements:[6,8],total:14});
 function hasFeasibleSchedule(bWork){
  const jobs=[[0,4,2],[4,8,2],[8,12,2],[0,6,bWork],[6,12,bWork]];
  const examined=new Set();
  function canFinish(time,remaining){
   if(jobs.some(([,due],index)=>time>=due && remaining[index]>0))return false;
   if(remaining.every(work=>work===0))return true;
   const key=[time,...remaining].join(',');
   if(examined.has(key))return false;
   examined.add(key);
   const eligible=jobs.flatMap(([release],index)=>time>=release && remaining[index]>0?[index]:[]);
   if(!eligible.length)return canFinish(time+1,remaining);
   return eligible.some(index=>{
    const next=[...remaining];
    next[index]--;
    return canFinish(time+1,next);
   });
  }
  return canFinish(0,jobs.map(job=>job[2]));
 }
 assert.equal(hasFeasibleSchedule(3),true);
 assert.equal(hasFeasibleSchedule(4),false);
});

test('anchored deadlines avoid accumulated drift and longer spans can admit extra higher priority work',()=>{
 assert.deepEqual(forgePeriodicStarts(),[[0,4,9],[0,3,6],[0,4,6]]);
 assert.deepEqual(forgeResponseBounds().map(({values,phase})=>[values,phase]),[[[2,4,4],'stable'],[[3,5,7],'late']]);
 assert.deepEqual(forgePriorityDelay().map(trial=>trial.highFinished),[6,3]);
});

test('the finish boundary and total energy depend on speed and both forms of power',()=>{
 for(const [base,powers] of [['low',[3,10,29]],['high',[9,16,35]]]){
  for(const deadline of [3,6])for(const speed of [1,2,3]){
   const trace=energyScheduleTrace(base,deadline,speed);
   const active=Math.ceil(6/speed);
   assert.equal(trace.finish,active);
   assert.equal(trace.energy,active*powers[speed-1]+6-active);
   assert.equal(trace.meets,active<=deadline);
  }
 }
 assert.match(runForgeEnergy([1],'high',6).lines.join('\n'),/消費 54.*\n.*消費 51.*\n.*消費 74/);
});

test('all ten stages reject wrong choices, including energy savings that miss the deadline',()=>{
 const stages=newEntrances['forge-realtime-energy'].scenarios;
 const trials=[runForgeRealtimeKind,runForgeRealtimeEvidence,runForgeRealtimePolicy,runForgeAdmission,
  runForgeDrift,runForgeResponseBound,runForgePriorityDelay,choice=>runForgeEnergy(choice,'low',3),
  choice=>runForgeEnergy(choice,'high',6),choice=>runForgeEnergy(choice,'low',6)];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[0,2,1,1,2,0,1,1,1,0][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
