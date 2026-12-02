import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewParallelImplementationsAndEnergy} from '../src/workshop-compare-the-two-guild-calculators-under-the-same-test.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewParallelImplementationsAndEnergy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.equivalence.run([trials.equivalence.answer].flat()).plot.rows.map(r=>r[2]),["全出力が参照と一致","全出力が参照と一致"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[3]),["0.0206 J","0.2670 J"]);
 assert.deepEqual(trials.critique.run([trials.critique.answer].flat()).plot.rows.map(r=>r[1]),["同じ入力の全出力を照合した","同じ条件で反復し、区間と一回の時間を分けた","短いGPUボードの測定から概算。機器全体や転送の計測は別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-two-guild-calculators-under-the-same-test';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-accept-each-warehouse-order-only-once"]),false);
 assert.equal(visible(["workshop-average-deliveries-of-small-and-very-large-values"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(reviewParallelImplementationsAndEnergy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-the-two-guild-calculators-under-the-same-test";
 const trials=[[[["short","compare","run"],"照合 調べた枚数が違う"],[["equal","compare","run"],"照合 八枚とも同じ答え"]],[[["near","measure","run"],"台の灯りの油 24目盛り"],[["switch","measure","run"],"台の灯りの油 48目盛り"]],[[["bench","measure","measure","run"],"繰り返した回数 2回"],[["full","measure","measure","run"],"棚順の台 17刻、31目盛り"]]];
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
