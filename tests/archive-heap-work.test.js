import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runHeapBuild,runHeapCosts,runHeapExtract,runHeapOrder,traceHeapWork} from '../src/archive-heap-work.js';

const isHeap=cards=>cards.every(({value},i)=>i===0||cards[Math.floor((i-1)/2)].value>=value);

test('heap building and extraction preserve the active heap, sorted suffix and all records',()=>{
 let inputs=[[]];
 for(let size=0;size<=6;size++){
  for(const input of inputs){
   const cards=input.map((value,id)=>({value,id}));
   const trace=traceHeapWork(cards);
   const ascending=[...input].sort((a,b)=>a-b);
   assert.ok(isHeap(trace.heap));
   assert.deepEqual(trace.items.map(({value})=>value),ascending);
   assert.deepEqual([...trace.items].sort((a,b)=>a.id-b.id),cards);
   for(const [i,{active,afterSwap,items}] of trace.extractions.entries()){
    assert.equal(active,size-1-i);
    assert.deepEqual(afterSwap.slice(active),items.slice(active));
    assert.ok(isHeap(items.slice(0,active)));
    assert.deepEqual(items.slice(active).map(({value})=>value),ascending.slice(active));
   }
   assert.ok(trace.buildComparisons<=2*size);
  }
  inputs=inputs.flatMap(input=>[0,1,2].map(value=>[...input,value]));
 }
 assert.match(runHeapBuild([1]).lines.at(-1),/上に大きい値を置く約束が守られていません/);
 assert.match(runHeapBuild([0]).lines.at(-1),/根の 7 が全体の最大/);
 assert.match(runHeapOrder([1]).lines[1],/1・2B・2A/);
});

test('phase comparison counts agree with a separate counting implementation',()=>{
 for(let length=2;length<=64;length++){
  const array=Array.from({length},(_,i)=>i+1),input=[...array];
  let comparisons=0;
  function sink(node,active){
   while(2*node+1<active){
    let child=2*node+1;
    if(child+1<active){comparisons++;if(array[child]<array[child+1])child++;}
    comparisons++;
    if(array[child]<=array[node])break;
    [array[child],array[node]]=[array[node],array[child]];
    node=child;
   }
  }
  for(let i=Math.floor(length/2)-1;i>=0;i--)sink(i,length);
  const construction=comparisons;
  for(let last=length-1;last>0;last--){
   [array[0],array[last]]=[array[last],array[0]];
   sink(0,last);
  }
  const trial=traceHeapWork(input.map((value,id)=>({id,value})));
  assert.equal(trial.buildComparisons,construction);
  assert.equal(trial.extractComparisons,comparisons-construction);
 }
 assert.match(runHeapExtract([0,1,2]).lines[1],/最大の 7 を確定/);
});

test('quest and trial agree for all selections and valid draft sequences',()=>{
 const id='archive-heap-work',runs=[runHeapBuild,runHeapExtract,runHeapOrder,runHeapCosts];
 function sequences(pool){
  return [[],...pool.flatMap(card=>sequences(pool.filter(i=>i!==card)).map(other=>[card,...other]))];
 }
 for(const [stage,run] of runs.entries()){
  const cards=Array.from({length:[2,4,3,4][stage]},(_,i)=>i);
  for(const choices of sequences(cards)){
   assert.equal(run(choices).ok,checkNewEntrance(id,stage,choices),`${stage}: ${choices}`);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0]]},{[id]:[0,1]}),true);
});
