import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenBoardWork,gardenTrayWork,gardenGrowthTrials} from '../src/garden-growth-orders.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('回数の上下界と固定した係数の反例を確かめる',()=>{
 assert.deepEqual([1,2,3].map(gardenBoardWork),[6,17,34]);
 for(let n=1;n<=1024;n++){
  assert.ok(3*n*n<=gardenBoardWork(n)&&gardenBoardWork(n)<=6*n*n);
  if(n>=3)assert.ok(gardenBoardWork(n)<=4*n*n);
 }
 assert.ok(gardenBoardWork(1)>4);
 assert.ok(gardenBoardWork(3)<36);
 assert.equal(gardenGrowthTrials.bounds.run([0]).ok,true);
 assert.equal(gardenGrowthTrials.bounds.run([1]).ok,false);
 assert.equal(gardenGrowthTrials.bounds.run([2]).ok,false);
});

test('二つの回数が逆転し、以後の比は下がる',()=>{
 assert.deepEqual(gardenTrayWork(64),{merge:4608,pairs:4096});
 assert.deepEqual(gardenTrayWork(128),{merge:10752,pairs:16384});
 for(let k=7;k<=24;k++){
  const a=gardenTrayWork(2**k),b=gardenTrayWork(2**(k+1));
  assert.ok(a.merge<a.pairs);
  assert.ok(b.merge/b.pairs<=0.75*(a.merge/a.pairs));
 }
 assert.deepEqual(gardenGrowthTrials.cases.run([2]).plot.rows,[[8,1,8,4],[32,1,32,6],[64,1,64,7]]);
});

test('地図の依頼後に開き、六つの場面すべてで判定が一致する',()=>{
 const id='garden-growth-orders';
 const visible=completed=>lateRegionQuestGroups('garden',completed,false).find(group=>group.id==='local-28').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['garden-path-graphs']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(gardenGrowthTrials).forEach((trial,i)=>{
  for(let index=0;index<trial.choices.length;index++){
   const correct=index===trial.answer;
   assert.equal(trial.run([index]).ok,correct);
   assert.equal(checkNewEntrance(id,i,[index]),correct);
  }
 });
});
