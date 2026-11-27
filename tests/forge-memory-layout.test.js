import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 forgeBuddyTrace,forgeFits,forgeFrameLayout,forgeImageSections,forgeLifetimes,
 runForgeBuddyMerge,runForgeBuddySplit,runForgeFit,runForgeFrames,runForgeImage,runForgeLifetime,
} from '../src/forge-memory-layout.js';

test('code, initialized data and zero-initialized data require different contents and permissions',()=>{
 const sections=forgeImageSections();
 assert.deepEqual(sections.map(({file,space})=>[file,space]),[[4,4],[2,2],[0,2]]);
 assert.deepEqual(sections.map(({permission})=>permission),['読取りと実行','読取りと書込み','読取りと書込み']);
 assert.deepEqual(forgeLifetimes(),[
  {liveAfterReturn:false,liveAfterFree:null},{liveAfterReturn:true,liveAfterFree:false},
 ]);
});

test('the free-list choice changes whether a later contiguous request fits',()=>{
 assert.deepEqual(forgeFits(),[
  {small:4,six:null,free:[3,2,4],recovered:[3,6,4]},
  {small:11,six:4,free:[3,6],recovered:null},
 ]);
 assert.deepEqual(forgeFrameLayout(),{frameIds:[0,2],pages:2,width:4,unused:2});
});

test('a buddy allocator splits at powers of two and coalesces only free partners',()=>{
 const [first,second,third,freeB,freeC,freeA]=forgeBuddyTrace();
 assert.deepEqual(first.used.A,{start:0,size:8,requested:5});
 assert.deepEqual(second.used.B,{start:8,size:2,requested:2});
 assert.deepEqual(third.used.C,{start:12,size:4,requested:3});
 assert.deepEqual(freeB.merges,[{start:8,size:4}]);
 assert.deepEqual(freeC.merges,[{start:8,size:8}]);
 assert.deepEqual(freeA.free,[{start:0,size:16}]);
 assert.deepEqual(forgeBuddyTrace([['allocate','X',20],['free','X']]),[null,null]);
});

test('buddy allocations stay aligned and partition the pool through all release orders',()=>{
 const labels=['A','B','C'];
 const orders=labels.flatMap(first=>labels.filter(id=>id!==first)
  .map(second=>[first,second,labels.find(id=>id!==first && id!==second)]));
 const rounded=size=>2**Math.ceil(Math.log2(size));
 for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++){
  const values=[a,b,c];
  if(values.reduce((total,value)=>total+rounded(value),0)>16)continue;
  for(const order of orders){
   const trace=forgeBuddyTrace([
    ...labels.map((id,index)=>['allocate',id,values[index]]),
    ...order.map(id=>['free',id]),
   ]);
   for(const {free,used} of trace){
    const blocks=[...free,...Object.values(used)].sort((left,right)=>left.start-right.start);
    let covered=0;
    for(const {start,size,requested} of blocks){
     assert.equal(start%size,0);
     assert.equal(start,covered);
     if(requested!==undefined)assert.equal(size,rounded(requested));
     covered+=size;
    }
    assert.equal(covered,16);
    for(const block of free)assert.ok(!free.some(other=>other.size===block.size && other.start===(block.start^block.size)));
   }
   assert.deepEqual(trace.at(-1).free,[{start:0,size:16}]);
  }
 }
});

test('all seven stages require one correct solution and produce feedback',()=>{
 const stages=newEntrances['forge-memory-layout'].scenarios;
 const trials=[choice=>runForgeImage(choice,0),choice=>runForgeImage(choice,1),runForgeLifetime,
  runForgeFit,runForgeFrames,runForgeBuddySplit,runForgeBuddyMerge];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[0,1,2,0,1,1,2][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
