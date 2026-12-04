import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readObservedReliabilityAndAvailability} from '../src/workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=readObservedReliabilityAndAvailability;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["2","3","5"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["条件がそろうと誤った動作につながり得る","利用者に必要な動作を続けられなかった","条件や長さ、その範囲でのモデルを別に決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist"]),false);
 assert.equal(visible(["workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(readObservedReliabilityAndAvailability).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log";
 const trials=[[[["run"],"灯っていた時間 30"],[["period:market","run"],"90.91%"]],[[["run"],"止まった回数 2"],[["part:wick","run"],"止まった回数 1"]]];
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
