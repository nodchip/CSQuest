import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {decreaseByConstantOrFactor} from '../src/workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=decreaseByConstantOrFactor;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.constant.run([trials.constant.answer].flat()).plot.rows.map(r=>r[1]),["未処理が4枚","未処理が3枚","未処理が2枚"]);
 assert.deepEqual(trials.factor.run([trials.factor.answer].flat()).plot.rows.map(r=>r[2]),["9～16の8枚","13～16の4枚","13"]);
 assert.deepEqual(trials.contrast.run([trials.contrast.answer].flat()).plot.rows.map(r=>r[2]),["減らす回数と一回の仕事を調べる","何回半分にするかと一回の仕事を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-improve-the-valley-plan-by-combining-differences"]),false);
 assert.equal(visible(["workshop-check-every-cargo-combination-that-fits-the-cart"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(decreaseByConstantOrFactor).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step";
 const trials=[[[["insert","run"],"未処理 3枚"],[["insert","run"],"未処理 2枚"]],[[["inspect","right","run"],"残る候補 9～16"],[["inspect","right","inspect","left","inspect","run"],"探した結果 13を見つけた"]],[[["linear","run"],"比べた札 13枚"],[["half","run"],"比べた札 4枚"]]];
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
