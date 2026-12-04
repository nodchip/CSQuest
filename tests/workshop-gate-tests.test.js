import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runWorkshopBoundaryTests,runWorkshopStateTests} from '../src/workshop-gate-tests.js';

test('the suites pass precisely when the expected outcomes and required coverage both match',()=>{
 for(const [length,run,correctMask] of [[8,runWorkshopBoundaryTests,221],[5,runWorkshopStateTests,9]]){
  for(let mask=0;mask<2**length;mask++){
   const cards=Array.from({length},(_,i)=>i).filter(i=>mask&(1<<i));
   assert.equal(run(cards).ok,mask===correctMask,mask);
  }
 }
});

test('four partitions alone do not exercise all boundary failures',()=>{
 const representative=runWorkshopBoundaryTests([6,5,3,4]);
 assert.equal(representative.ok,false);
 assert.match(representative.lines.at(-1),/入力の区分 4 \/ 4、見つけた試作品の不具合 2 \/ 3/);
 const wrongExpected=runWorkshopBoundaryTests([0,1,3,4,6,7]);
 assert.match(wrongExpected.lines.at(-1),/門の決まりと違う答えを書いた/);
 assert.ok(!wrongExpected.ok);
});

test('all four state and action pairs still can miss a defect that depends on repeated attempts',()=>{
 const attempts=runWorkshopStateTests([3,4]);
 assert.equal(attempts.ok,false);
 assert.match(attempts.lines.at(-1),/状態と操作の組 4 \/ 4、見つけた試作品の不具合 2 \/ 3/);
 const suite=runWorkshopStateTests([0,3]);
 assert.match(suite.lines[0],/最後は施錠され、0人通ります.*試作品Cは施錠され、1人通りました/);
 assert.match(suite.lines[1],/最後は施錠され、1人通ります.*試作品Bは解錠され、1人通りました/);
 assert.equal(suite.ok,true);
});

test('partially constructed suites and accepted trials can be restored',()=>{
 const id='workshop-gate-tests',answers=[[1],[0,2,3,4,6,7],[2],[0,3],[0]];
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,1,[0,1,3,4,6,7]),false);
 assert.equal(checkNewEntrance(id,3,[3,4]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,3)},{[id]:[3]}),true);
});
