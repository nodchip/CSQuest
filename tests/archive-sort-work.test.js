import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runInsertionWork,runSelectionWork,runSortingCosts,traceInsertionWork,traceSelectionWork} from '../src/archive-sort-work.js';

test('insertion preserves stable identity and both sorts preserve the multiset and sort every small input',()=>{
 let inputs=[[]];
 for(let size=0;size<=6;size++){
  for(const input of inputs){
   const cards=input.map((value,id)=>({value,id}));
   const expected=[...cards].sort((a,b)=>a.value-b.value||a.id-b.id);
   const insertion=traceInsertionWork(cards),selection=traceSelectionWork(cards);
   assert.deepEqual(insertion.items,expected);
   assert.deepEqual([...selection.items].sort((a,b)=>a.value-b.value||a.id-b.id),expected);
   assert.deepEqual(selection.items.map(c=>c.value),expected.map(c=>c.value));
   assert.equal(selection.comparisons,size*(size-1)/2||0);
   for(const [pass,sorted] of insertion.passes.entries()){
    assert.deepEqual(sorted,cards.slice(0,pass+2).sort((a,b)=>a.value-b.value||a.id-b.id));
   }
   for(const [pass,order] of selection.passes.entries()){
    assert.deepEqual(order.slice(0,pass+1).map(c=>c.value),expected.slice(0,pass+1).map(c=>c.value));
   }
  }
  inputs=inputs.flatMap(input=>[0,1,2].map(value=>[...input,value]));
 }
 assert.match(runInsertionWork([0,2]).lines.at(-1),/順序が入れ替わりました/);
 assert.match(runSelectionWork([0]).lines[1],/1・2B・2A/);
 assert.match(runSelectionWork([1]).lines.at(-1),/順も変わりませんでした/);
});

test('measured cases match the exact linear best and quadratic worst comparison counts',()=>{
 for(let size=1;size<=32;size++){
  const ascending=Array.from({length:size},(_,id)=>({id,value:id}));
  const descending=[...ascending].reverse();
  assert.equal(traceInsertionWork(ascending).comparisons,size-1);
  assert.equal(traceInsertionWork(descending).comparisons,size*(size-1)/2);
  assert.equal(traceSelectionWork(ascending).comparisons,size*(size-1)/2);
  assert.equal(traceSelectionWork(descending).comparisons,size*(size-1)/2);
 }
 assert.match(runSortingCosts([0,1,2]).lines[3],/32枚。挿入ソートは昇順 31回、逆順 496回。選択ソートは昇順 496回、逆順 496回/);
});

test('every card combination produces the same trial and progress decision',()=>{
 const id='archive-sort-work',runs=[runInsertionWork,runSelectionWork,runSortingCosts];
 for(const [stage,run] of runs.entries()){
  const length=stage===2?5:3;
  for(let mask=0;mask<2**length;mask++){
   const cards=Array.from({length},(_,i)=>i).filter(i=>mask&(1<<i));
   assert.equal(run(cards).ok,checkNewEntrance(id,stage,cards),`${stage}: ${cards}`);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1],[0]]},{[id]:[0,4]}),true);
});
