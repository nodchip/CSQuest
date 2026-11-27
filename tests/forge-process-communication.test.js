import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 compareForgeMedia,forgeEnvironmentCopies,forgePipeReads,forgeSharedHandOff,forgeSignalNotices,forgeTransportPlan,
 runForgeEnvironment,runForgeMediaCompare,runForgePipeEof,runForgePipeUse,runForgeSharedOrder,
 runForgeSharedUse,runForgeSignalUse,runForgeTransportPlan,
} from '../src/forge-process-communication.js';

test('pipe data is read in order, empty with a writer differs from EOF, and buffered data survives closing',()=>{
 const {open,nonblocking,drained,eof}=forgePipeReads();
 assert.equal(open.sawWait,true);
 assert.equal(nonblocking.sawAgain,true);
 assert.equal(open.sawEof,false);
 assert.deepEqual(drained.reads,['A','B']);
 assert.equal(drained.sawBufferedClosed,true);
 assert.equal(eof.sawEof,true);
});

test('shared data becomes complete after synchronization, not merely after an early notice',()=>{
 assert.deepEqual(forgeSharedHandOff(0),{copied:[7,0],ready:false});
 assert.deepEqual(forgeSharedHandOff(1),{copied:[7,9],ready:true});
 assert.deepEqual(forgeSharedHandOff(2),{copied:[7,0],ready:true});
 assert.deepEqual(forgeSignalNotices(),{sent:2,delivered:1,payload:[7,9]});
});

test('child environment values are captured at startup and the calculation returns on a separate channel',()=>{
 assert.deepEqual(forgeEnvironmentCopies(),{initial:'blue',first:'blue',second:'red',parent:'red'});
 assert.equal(forgeTransportPlan(0).result,null);
 assert.deepEqual(forgeTransportPlan(1),{childSetting:'blue',result:7,state:'最後の書き口も閉じると EOF'});
 assert.equal(forgeTransportPlan(2).childSetting,null);
});

test('a received message is consumed, shared data can be reread, and replicated data can be stale',()=>{
 assert.deepEqual(compareForgeMedia(),{deliveries:[1,null],sharedReads:[1,1],mapReads:[0,1,1]});
});

test('all eight exercises require an appropriate mechanism or ordering',()=>{
 const stages=newEntrances['forge-process-communication'].scenarios;
 const trials=[runForgePipeUse,runForgePipeEof,runForgeSharedUse,runForgeSharedOrder,
  runForgeSignalUse,runForgeEnvironment,runForgeMediaCompare,runForgeTransportPlan];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[1,1,0,1,1,0,0,1][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
