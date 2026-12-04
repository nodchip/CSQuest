import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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
 assert.match(lightLimitTrials.techniques.run([0]).lines[0],/極限は4.*極限は 1\/2/);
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

test('指定した条件で実際の結果を計算してから進む',()=>{
 const id="observatory-light-limits";
 const expected=[
  [
   [["run"],"三枚目の札 3、1の札の数 1"],
   [["order:interleave","run"],"三枚目の札 1、1の札の数 3"],
  ],
  [
   [["run"],"最初の鏡 4番目、最初の光のずれ 0.25、それ以降の光も幅より内側か 最初が境目にある"],
   [["start:next","run"],"最初の鏡 5番目、最初の光のずれ 0.2、それ以降の光も幅より内側か すべて内側"],
   [["width:tenth","run"],"最初の鏡 11番目、最初の光のずれ 0.090909"],
  ],
  [
   [["run"],"いちばん大きいずれ 0.84、二つの端とも幅より内側か 内側"],
   [["width:narrow","run"],"いちばん大きいずれ 0.84、二つの端とも幅より内側か 片方が外に出る"],
   [["mirror:scaled","run"],"いちばん大きいずれ 0.0804、二つの端とも幅より内側か 内側"],
  ],
  [
   [["run"],"最後の日に足した光 0.25、初日からの合計 0.75"],
   [["days:8","run"],"初日からの合計 0.996094"],
   [["ratio:steady","run"],"初日からの合計 8"],
  ],
  [
   [["run"],"区切りの日数 1、区切りの最後の日に足す光 0.5"],
   [["block:3","run"],"どの区切りでも足せる量の下限 0.5、初日からの合計の下限 2.5"],
   [["block:6","run"],"どの区切りでも足せる量の下限 0.5、初日からの合計の下限 4"],
  ],
  [
   [["run"],"上を下で割った値 0を0で割れない、共通する掛け算を外した式の値 4"],
   [["distance:0.01","run"],"上を下で割った値 4.01"],
   [["bench:turn","distance:0","run"],"上を下で割った値 0を0で割れない、上と下の変わり方を二度調べた後の比 0.5"],
   [["distance:0.25","run"],"上を下で割った値 0.497401"],
   [["distance:0.01","run"],"上を下で割った値 0.499996"],
  ],
 ];
 for(const [stage,comparisons] of expected.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
