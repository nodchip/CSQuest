import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateReliabilityWithMultipleModels} from '../src/workshop-estimate-reliability-with-observed-rates-and-two-probability-models.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=estimateReliabilityWithMultipleModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["198÷200＝0.99","故障しない確率 exp(−0.002×10)≒0.9802","直接同じ種類として比べない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["0.99×0.98＝0.9702","1−0.01×0.02＝0.9998","独立の式をそのまま使えない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-reliability-with-observed-rates-and-two-probability-models';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback"]),false);
 assert.equal(visible(["workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(estimateReliabilityWithMultipleModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-estimate-reliability-with-observed-rates-and-two-probability-models";
 const trials=[[[["run"],"198"],[["book:clock","run"],"0.980199"],[["duration:long","run"],"0.904837"]],[[["run"],"0.9702"],[["require:either","run"],"0.9998"],[["source:shared","run"],"0.994801"]]];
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
