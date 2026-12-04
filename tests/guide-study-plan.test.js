import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reassignSignResults,signPlanTallyMarkup,signPlanTrials} from '../src/guide-study-plan.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const id='guide-study-plan';

test('6人ずつの割当を重複なく数え、両側と片側を区別する',()=>{
 const result=reassignSignResults({size:6,old:1,revised:5});
 assert.deepEqual(result.distribution.map(row=>row.ways),[1,36,225,400,225,36,1]);
 assert.deepEqual(result.distribution.filter(row=>row.atLeastAsFar).map(row=>row.count),[0,1,5,6]);
 assert.equal(result.total,924);
 assert.equal(result.twoSided,74);
 assert.equal(result.improvement,37);
 assert.equal(reassignSignResults({size:6,old:5,revised:1}).twoSided,result.twoSided);
 const tied=reassignSignResults({size:2,old:1,revised:1});
 assert.equal(tied.twoSided,tied.total);
 const impossible=reassignSignResults({size:2,old:0,revised:0});
 assert.deepEqual(impossible.distribution,[{count:0,ways:6,atLeastAsFar:true}]);
});

test('事前登録と後の分析を区別し、最初の計画と結果を確認できる',()=>{
 assert.equal(signPlanTrials.plan.run([1]).ok,false);
 assert.match(signPlanTrials.plan.run([0]).lines[0],/記録を開く前/);
 assert.match(signPlanTallyMarkup(),/先に預けた計画を見る.*両側/);
 assert.equal(signPlanTrials.test.run([2]).ok,false);
 assert.equal(signPlanTrials.test.run([2]).plot,undefined);
 assert.match(signPlanTrials.test.run([1]).lines[1],/924.*74.*8.01/);
 assert.match(signPlanTrials.disclose.run([2]).lines[0],/74／924.*8.01％.*37／924.*4.00％/);
 assert.equal(signPlanTrials.conclude.run([2]).ok,false);
});

test('決めた手順と進行判定が一致し、案内の試用と報告の後に開く',()=>{
 const quest=newEntrances[id],trials=Object.values(signPlanTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  for(const choices of [[],[0],[1],[2],[3],[0,1],[2,2]]){
   assert.equal(trial.run(choices).ok,checkNewEntrance(id,index,choices));
  }
 }
 const available=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done)
  .flatMap(group=>group.available).includes(id);
 assert.equal(available(['guide-sign-study']),false);
 assert.equal(available(['guide-sign-study','guide-study-findings']),true);
});

test('trial results determine advancement',()=>{
 const id="guide-study-plan";
 const trials=[[[["run"],"窓口の受け取り順で分かる"],[["order:recordFirst","run"],"記録を開いた後なので確かめられない"]],[[["run"],"案Aの到着 1／6人、案Bの到着 5／6人"],[["people:noHelp","run"],"案Aの到着 1／4人、案Bの到着 5／5人"]],[[["run"],"二組への分け方 924通り、今回と同じか、それ以上の差が出る分け方 74通り、当てはまる割合 8.01％"],[["direction:one","run"],"37通り、当てはまる割合 4.00％"]],[[["run"],"5％を下回るか 下回らない、最初に決めた結果として出せるか 出せる"],[["direction:one","run"],"5％を下回るか 下回る、最初に決めた結果として出せるか 後で選んだ方法なのでそのまま出せない"]],[[["run"],"前から決めた方法の結果 載らない"],[["method:separate","run"],"前から決めた方法の結果 8.01％、後からの結果 参考として 4.00％"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
