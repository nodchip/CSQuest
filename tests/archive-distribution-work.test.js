import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {countAndPlace,runBucketDistribution,runCountingDistribution,runDistributionCosts,runRadixDistribution,traceBuckets,traceRadixCards} from '../src/archive-distribution-work.js';

test('counting, least-significant-first radix and stable bucket sorting preserve every small input',()=>{
 let inputs=[[]];
 for(let size=0;size<=5;size++){
  for(const input of inputs){
   const cards=input.map((value,id)=>({value,id}));
   const expected=[...cards].sort((a,b)=>a.value-b.value||a.id-b.id);
   const counted=countAndPlace(cards,37);
   assert.deepEqual(counted.items,expected);
   assert.deepEqual(counted.counts,Array.from({length:37},(_,key)=>input.filter(value=>value===key).length));
   assert.deepEqual(counted.cumulative,Array.from({length:37},(_,key)=>input.filter(value=>value<=key).length));
   const [ones,both]=traceRadixCards(cards,[0,1]);
   assert.deepEqual(ones,[...cards].sort((a,b)=>a.value%10-b.value%10||a.id-b.id));
   assert.deepEqual(both,expected);
   assert.deepEqual(traceBuckets(cards,4,10).items,expected);
  }
  inputs=inputs.flatMap(input=>[0,11,12,21,36].map(value=>[...input,value]));
 }
});

test('unstable placement, early highest-digit pass and concentrated boxes expose the intended failure points',()=>{
 assert.match(runCountingDistribution([0,2]).lines[1],/0B・0A・1・2B・2A/);
 assert.match(runRadixDistribution([1,2]).lines[0],/次の仕分け 11A・11B・21・12・22/);
 assert.match(runRadixDistribution([0,3]).lines.at(-1),/番号順または同じ番号の到着順を保てませんでした/);
 const sorted=runBucketDistribution([0]);
 assert.match(sorted.lines[0],/2・2・2・2。箱の中で 4 回比較/);
 assert.match(sorted.lines[1],/8・0・0・0。箱の中で 28 回比較/);
 assert.match(runBucketDistribution([1]).lines[0],/集めた順 20・10/);
 assert.match(runDistributionCosts([0,1,2]).lines[0],/1000 欄/);
});

test('trial and progression decisions agree for every selection and partial drafts restore',()=>{
 const id='archive-distribution-work',runs=[runCountingDistribution,runRadixDistribution,runBucketDistribution,runDistributionCosts];
 for(const [stage,run] of runs.entries()){
  const cardinality=[3,4,2,4][stage];
  for(let mask=0;mask<2**cardinality;mask++){
   const selection=Array.from({length:cardinality},(_,i)=>i).filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,stage,selection),`${stage}: ${selection}`);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1]]},{[id]:[0,3]}),true);
});
