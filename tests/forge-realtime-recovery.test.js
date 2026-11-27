import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 realtimeMemoryTrials,recoveryCombination,recoveryDisplay,recoveryRtosTrials,recoveryWatchdog,timelyDiskJobs,
 runForgeCheckedRestart,runForgeRecoveryPair,runForgeReserveDisk,runForgeReserveMemory,runForgeRtos,
 runForgeSafeOutput,runForgeWatchdogProgress,runForgeWatchdogTimeout,
} from '../src/forge-realtime-recovery.js';

test('only resident pinned pages and timely disk service meet the separate deadlines',()=>{
 assert.deepEqual(realtimeMemoryTrials().map(({preparation,locked,response,fault})=>
  [preparation,locked,response,fault]),[[0,false,4,true],[3,true,1,false],[3,false,4,true]]);
 assert.deepEqual(timelyDiskJobs(0),{readStarts:3,writeStarts:0,writeEnds:3,finish:5});
 assert.deepEqual(timelyDiskJobs(1),{readStarts:0,writeStarts:1,writeEnds:4,finish:2});
 assert.equal(timelyDiskJobs(2).finish,5);
});

test('the watchdog distinguishes a true stall from a delayed progress report and a busy monitor',()=>{
 assert.deepEqual(recoveryWatchdog('slow3'),{time:3,reset:true,progress:0});
 assert.deepEqual(recoveryWatchdog('slow5'),{time:6,reset:false,progress:1});
 assert.deepEqual(recoveryWatchdog('stalled5'),{time:5,reset:true,progress:0});
 assert.deepEqual(recoveryWatchdog('blind'),{time:6,reset:false,progress:0});
});

test('the displayed ready state requires validated settings and fresh input after a reset',()=>{
 assert.deepEqual(recoveryDisplay(0).map(step=>step.status),['準備できた','準備できた','準備できた','準備できた']);
 assert.deepEqual(recoveryDisplay(1).map(step=>step.status),['確認中','確認中','確認中','準備できた']);
 assert.deepEqual(recoveryDisplay(2).map(step=>step.status),['確認中','確認中','準備できた','準備できた']);
});

test('policy and resident memory affect the urgent task at different moments',()=>{
 assert.deepEqual(recoveryRtosTrials().map(({highFinished,yielded})=>[highFinished,yielded]),
  [[3,false],[5,false],[3,true]]);
 assert.deepEqual(recoveryCombination().map(({finish,met})=>[finish,met]),
  [[3,true],[5,false],[6,false],[8,false]]);
});

test('all eight stages reject premature restart, bad timing and other wrong choices',()=>{
 const stages=newEntrances['forge-realtime-recovery'].scenarios;
 const trials=[runForgeReserveMemory,runForgeReserveDisk,runForgeWatchdogTimeout,runForgeWatchdogProgress,
  runForgeSafeOutput,runForgeCheckedRestart,runForgeRtos,runForgeRecoveryPair];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[1,1,1,1,1,2,0,0][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
