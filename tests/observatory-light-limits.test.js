import test from 'node:test';
import assert from 'node:assert/strict';
import {reciprocalLimitIndex,geometricLampSum,harmonicBlock,lightLimitTrials} from '../src/observatory-light-limits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('指定幅と等しい逆数を境界から外し、以降の全ての項を入れる',()=>{
 for(const epsilon of [0.25,0.1,0.07,0.005,2]){
  const n=reciprocalLimitIndex(epsilon);
  assert.ok(1/n<epsilon&&1/(n+10)<epsilon);
  if(n>1)assert.ok(1/(n-1)>=epsilon);
 }
 assert.equal(reciprocalLimitIndex(0.25),5);
 assert.equal(reciprocalLimitIndex(0.1),11);
});

test('等比の和の公式と、調和級数の各区間の下限を確かめる',()=>{
 for(const r of [0.5,0.25,-0.5,1,1.5]){
  for(let n=1;n<=8;n++){
   const explicit=Array.from({length:n},(_,index)=>r**(index+1)).reduce((sum,term)=>sum+term);
   assert.equal(geometricLampSum(r,n),explicit);
  }
 }
 assert.deepEqual([1,2,3,4].map(k=>harmonicBlock(k).from),[2,3,5,9]);
 assert.deepEqual([1,2,3,4].map(k=>harmonicBlock(k).to),[2,4,8,16]);
 for(let k=1;k<=10;k++){
  const value=harmonicBlock(k);
  assert.equal(value.bound,0.5);
  assert.ok(value.total>=value.bound);
 }
 assert.match(lightLimitTrials.techniques.run([0]).lines[0],/極限は４.*極限は 1\/2/);
});

test('観測の調べ方のあとで開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-light-limits';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-pattern-summary']),false);
 assert.equal(visible(['observatory-pattern-summary','observatory-sample-plans']),true);
 const trials=Object.values(lightLimitTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
