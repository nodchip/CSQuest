import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 coherentLineTrace,runDispatchRoles,runEviction,runForgeAffinity,runInvalidateWrite,
 runOwnerRead,runStealWork,scheduleForgeQueues,
} from '../src/forge-smp-scheduling.js';

test('using an idle forge can save time even when the moved job must warm its cache',()=>{
 assert.match(runForgeAffinity([1]).lines.slice(0,3).join('\n'),/4 刻。\n.*3 刻。\n.*6 刻。/);
 const {starts,ends,makespan}=scheduleForgeQueues(1);
 assert.deepEqual(starts.map(({time,core,id})=>[time,core,id]),[[0,1,'A'],[0,2,'D'],[3,2,'C'],[4,1,'B']]);
 assert.deepEqual(ends,{A:4,B:6,C:6,D:3});
 assert.equal(makespan,6);
 assert.equal(scheduleForgeQueues(0).makespan,10);
 assert.equal(scheduleForgeQueues(2).makespan,14);
});

test('fixed dispatch has a different setup cost and failure condition from symmetric dispatch',()=>{
 assert.equal(runDispatchRoles([0],'small').ok,true);
 assert.match(runDispatchRoles([0],'small').lines.join('\n'),/2 刻.*\n.*3 刻/);
 assert.equal(runDispatchRoles([0],'failure').ok,false);
 assert.match(runDispatchRoles([1],'failure').lines.join('\n'),/割り当てられません.*\n.*5 刻/);
});

test('a dirty owner supplies the latest contents then an upgrade invalidates peer copies',()=>{
 const trace=coherentLineTrace([['write','A',6],['read','B'],['write','B',7],['read','A']]);
 assert.deepEqual(trace.map(step=>step.memory),[0,6,6,7]);
 assert.deepEqual(trace.map(step=>[step.caches.A.state,step.caches.B.state]),
  [['M','I'],['S','S'],['I','M'],['S','S']]);
 assert.deepEqual(trace.filter(step=>step.kind==='read').map(step=>[step.read,step.source]),[[6,'peer'],[7,'peer']]);
 assert.match(runEviction([0]).lines.join('\n'),/炉１ I ／ 炉２ I ／ 主記憶 7.*\n.*主記憶から 7/);
});

test('all 32,768 length-five two-core traces retain a single writer and agree with a serial register',()=>{
 const actions=['A','B'].flatMap(core=>[['read',core],['evict',core],['write',core,6],['write',core,7]]);
 function check(prefix){
  if(prefix.length<5){
   for(const action of actions)check([...prefix,action]);
   return;
  }
  let latest=0;
  const trace=coherentLineTrace(prefix);
  for(const [index,step] of trace.entries()){
   if(step.kind==='write')latest=prefix[index][2];
   if(step.kind==='read')assert.equal(step.read,latest);
   const copies=Object.values(step.caches),dirty=copies.filter(copy=>copy.state==='M');
   assert.ok(dirty.length<=1);
   if(dirty.length){
    assert.equal(dirty[0].value,latest);
    assert.equal(copies.find(copy=>copy!==dirty[0]).state,'I');
   }else assert.equal(step.memory,latest);
   for(const copy of copies)if(copy.state==='S')assert.equal(copy.value,latest);
  }
 }
 check([]);
});

test('every stage requires the correct placement, role or cache state',()=>{
 const stages=newEntrances['forge-smp-scheduling'].scenarios;
 const trials=[runForgeAffinity,runStealWork,choice=>runDispatchRoles(choice,'small'),
  choice=>runDispatchRoles(choice,'failure'),runOwnerRead,runInvalidateWrite,runEviction];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([1,2]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[1,1,0,1,1,1,0][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
