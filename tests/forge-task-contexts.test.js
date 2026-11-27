import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 forgeContextSnapshots,forgeTaskMemory,runForgeContextRestore,runForgeProtectedPages,
 runForgeSchedulerRoles,runForgeTaskQueue,runForgeThreadPurpose,taskQueueSnapshots,
} from '../src/forge-task-contexts.js';

test('a blocked task is separate from both a preempted and a completed task',()=>{
 const states=taskQueueSnapshots();
 assert.deepEqual(states.blocked.ready,['B','C']);
 assert.deepEqual(states.blocked.waiting,['A']);
 assert.deepEqual(states.sliced.ready,['C','B']);
 assert.deepEqual(states.sliced.waiting,['A']);
 assert.deepEqual(states.signaled.ready,['C','B','A']);
 assert.deepEqual(states.signaled.waiting,[]);
 assert.deepEqual(states.finished.finished,['C']);
 assert.deepEqual(states.finished.remaining,{A:1,B:1,C:0});
 for(const {ready,running,waiting,finished} of Object.values(states)){
  assert.deepEqual([...ready,...(running?[running]:[]),...waiting,...finished].sort(),['A','B','C']);
 }
});

test('interrupts preserve independent instruction pointers and the live register value across task changes',()=>{
 const trace=forgeContextSnapshots();
 assert.deepEqual(trace.filter(step=>step.action==='interrupt').map(({state})=>[state.mode,state.cpu.who]),
  [['kernel','A'],['kernel','B']]);
 const restored=trace.find(step=>step.action==='restoreA').state;
 assert.deepEqual(restored.saved,{A:{pc:1,value:2},B:{pc:1,value:20}});
 assert.deepEqual(restored.cpu,{who:'A',pc:1,value:2});
 assert.deepEqual(trace.at(-1).state.cpu,{who:'A',pc:2,value:5});
});

test('matching virtual page numbers use distinct frames unless the operating system maps them together',()=>{
 assert.deepEqual(forgeTaskMemory(),[{aFrame:0,bFrame:1,value:0},{aFrame:0,bFrame:0,value:7}]);
});

test('shared threads see a common value but separate processes can retain a message after one exits',()=>{
 assert.match(runForgeThreadPurpose([0],0).lines[0],/最初に読む値は 1.*後は 1.*B も終了/);
 assert.match(runForgeThreadPurpose([1],2).lines[0],/最初に読む値は 0.*後は 0.*B が 0/);
 assert.match(runForgeThreadPurpose([2],2).lines[0],/最初に読む値は 0.*後は 1.*B が 1/);
});

test('the four schedulers have separate effects on admission, dispatch, swapping and device requests',()=>{
 const {lines}=runForgeSchedulerRoles([0]);
 assert.match(lines[0],/長期.*実行可能/);
 assert.match(lines[1],/短期.*実行中/);
 assert.match(lines[2],/中期.*退避中・I\/O 待ち.*復帰.*実行可能/);
 assert.match(lines[3],/I\/O.*A・B.*残るのは B/);
});

test('all eight stages reject incorrect choices and incomplete trials',()=>{
 const stages=newEntrances['forge-task-contexts'].scenarios;
 const trials=[choice=>runForgeTaskQueue(choice,'blocked'),choice=>runForgeTaskQueue(choice,'sliced'),
  choice=>runForgeTaskQueue(choice,'signaled'),runForgeContextRestore,runForgeProtectedPages,
  choice=>runForgeThreadPurpose(choice,0),choice=>runForgeThreadPurpose(choice,2),runForgeSchedulerRoles];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[0,1,1,1,1,0,2,0][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
