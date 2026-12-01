import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {mergeArchivePair,mergeArchivePasses,prepareRuns,runArchiveDetection,runArchiveMergeGrowth,runArchiveMergeSchedule,runArchiveMergeTie} from '../src/archive-run-sorting.js';

test('natural runs and binary insertion preserve all items and equal-value arrival order',()=>{
 let inputs=[[]];
 for(let length=0;length<=6;length++){
  for(const input of inputs){
   const cards=input.map((value,id)=>({value,id}));
   const expected=[...cards].sort((a,b)=>a.value-b.value||a.id-b.id);
   for(const minimum of [1,2,4]){
    const runs=prepareRuns(cards,minimum);
    const restored=runs.flatMap(({items})=>items).map(({id})=>id).sort((a,b)=>a-b);
    assert.deepEqual(restored,cards.map(({id})=>id));
    for(const [i,run] of runs.entries()){
     if(run.descending)assert.ok(run.natural.slice(1).every((card,i)=>card.value<run.natural[i].value));
     assert.deepEqual(run.items,[...run.items].sort((a,b)=>a.value-b.value||a.id-b.id));
     if(i<runs.length-1)assert.ok(run.items.length>=minimum);
    }
    const merged=runs.reduce((before,run)=>mergeArchivePair(before,run.items).items,[]);
    assert.deepEqual(merged,expected);
   }
   assert.deepEqual(mergeArchivePasses(cards).items,expected);
  }
  inputs=inputs.flatMap(input=>[0,1,2].map(value=>[...input,value]));
 }
 assert.match(runArchiveDetection([0,1,2]).lines[0],/7・5A。.*2・5A・5B・7/);
 assert.match(runArchiveDetection([0,2,3]).lines[0],/7・5A・5B・2。.*2・5B・5A・7/);
});

test('adjacent choices show stable output, merge weight, growth and uneven quick partitions',()=>{
 assert.match(runArchiveMergeTie([0]).lines[0],/1・2A・2B・4・9/);
 assert.match(runArchiveMergeTie([1]).lines[0],/1・2B・2A・4・9/);
 assert.match(runArchiveMergeSchedule([0]).lines[0],/合計 28 枚/);
 assert.match(runArchiveMergeSchedule([1]).lines[0],/合計 24 枚/);
 for(const length of [1,2,4,8,16,32]){
  const cards=Array.from({length},(_,id)=>({id,value:length-id}));
  assert.deepEqual(mergeArchivePasses(cards).writes,Array(Math.log2(length)).fill(length));
 }
 const lines=runArchiveMergeGrowth([0,1,2,3]).lines.join('\n');
 assert.match(lines,/32 枚を短い列から順に合わせました。段の数は 5、一段で 32 枚、合計 160 枚/);
 assert.match(lines,/先頭を基準にすると 21 回、中央の札なら 10 回/);
});

test('every card combination gives the same decision in the trial and quest progression',()=>{
 const id='archive-run-sorting';
 const runs=[runArchiveDetection,runArchiveMergeTie,runArchiveMergeSchedule,runArchiveMergeGrowth];
 for(const [stage,run] of runs.entries()){
  const cardinality=[4,2,2,5][stage];
  for(let mask=0;mask<2**cardinality;mask++){
   const choices=Array.from({length:cardinality},(_,i)=>i).filter(i=>mask&(1<<i));
   assert.equal(run(choices).ok,checkNewEntrance(id,stage,choices),`${stage}: ${choices}`);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2],[0]]},{[id]:[0]}),true);
});
