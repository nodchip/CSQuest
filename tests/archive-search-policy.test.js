import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runBinaryShelfPolicy,runLinearShelfPolicy,runShelfComparisonPolicy,traceLinearShelf,traceShelfBoundary} from '../src/archive-search-policy.js';

test('linear search returns the first equal record on every small shelf, including unsorted and empty shelves',()=>{
 let shelves=[[]];
 for(let size=0;size<=5;size++){
  for(const shelf of shelves)for(let target=0;target<=3;target++){
   const index=shelf.indexOf(target),trace=traceLinearShelf(shelf,target);
   assert.equal(trace.index,index);
   assert.deepEqual(trace.probes,Array.from({length:index<0?shelf.length:index+1},(_,i)=>i));
  }
  shelves=shelves.flatMap(shelf=>[0,1,2].map(number=>[...shelf,number]));
 }
 assert.match(runLinearShelfPolicy([0,1,2,3]).lines[0],/棚にはあるのに/);
});

test('every short sorted shelf preserves the boundary and at least halves the remaining range',()=>{
 let worstBySize=[];
 let shelves=[[]];
 for(let size=0;size<=9;size++){
  let worst=0;
  for(const shelf of shelves)for(let target=-1;target<=3;target++){
   const expected=shelf.filter(number=>number<target).length;
   const {boundary,steps}=traceShelfBoundary(shelf,target);
   assert.equal(boundary,expected);
   let left=0,right=shelf.length;
   for(const {number,middle,before,after} of steps){
    assert.equal(right-left,before);
    assert.equal(shelf[middle],number);
    if(number<target)left=middle+1;
    else right=middle;
    assert.ok(left<=expected&&expected<=right);
    assert.equal(after,right-left);
    assert.ok(after<=Math.floor(before/2));
   }
   worst=Math.max(worst,steps.length);
  }
  worstBySize.push(worst);
  shelves=shelves.flatMap(shelf=>[0,1,2].filter(number=>number>=(shelf.at(-1)??0)).map(number=>[...shelf,number]));
 }
 assert.deepEqual(worstBySize,[0,1,2,2,3,3,3,3,4,4]);
 assert.match(runBinaryShelfPolicy([0,1,2,3]).lines[0],/同じ番号が手前にもあります/);
 assert.ok(runBinaryShelfPolicy([0,1,2,4]).lines.slice(1).every(line=>line.includes('目的の本がありません')));
});

test('trial decisions and quest validation agree on every combination of cards',()=>{
 const id='archive-search-policy';
 const trials=[runLinearShelfPolicy,runBinaryShelfPolicy,runShelfComparisonPolicy];
 for(const [scene,run] of trials.entries()){
  const cardinality=scene===0?4:5;
  for(let mask=0;mask<2**cardinality;mask++){
   const selected=Array.from({length:cardinality},(_,index)=>index).filter(index=>mask&(1<<index));
   assert.equal(run(selected).ok,checkNewEntrance(id,scene,selected),`scene ${scene}: ${selected}`);
  }
 }
 assert.deepEqual(runShelfComparisonPolicy([0,1,2,3]).lines.slice(0,4),[
  '7冊。端から一冊ずつ 7回、真ん中で範囲を絞ると 3回。','8冊。端から一冊ずつ 8回、真ん中で範囲を絞ると 4回。',
  '16冊。端から一冊ずつ 16回、真ん中で範囲を絞ると 5回。','64冊。端から一冊ずつ 64回、真ん中で範囲を絞ると 7回。',
 ]);
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2]]},{[id]:[0,1,4]}),true);
});
