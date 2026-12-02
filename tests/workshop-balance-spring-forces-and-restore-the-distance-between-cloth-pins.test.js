import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {springNetAndConstraints} from '../src/workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=springNetAndConstraints;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.network.run([trials.network.answer].flat()).plot.rows.map(r=>r[2]),["左と中央：自然長1、係数4","中央と右：自然長1、係数4","重力と他の力はこの計算で省く"]);
 assert.deepEqual(trials.constraint.run([trials.constraint.answer].flat()).plot.rows.map(r=>r[2]),["点の間隔1","二点に半分ずつ位置修正を配る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise"]),false);
 assert.equal(visible(["workshop-calculate-a-moving-particle-with-three-update-orders"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(springNetAndConstraints).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins";
 const trials=[[[["measure","run"],"合計の力 右へ2"],[["balance","measure","run"],"合計の力 釣り合う"],[["right","measure","run"],"合計の力 左へ2"]],[[["slide","run"],"間隔 2"],[["reset","fix","run"],"留め具の位置 0.5、1.5"],[["reset","pin","fix","run"],"留め具の位置 0、1"]]];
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
