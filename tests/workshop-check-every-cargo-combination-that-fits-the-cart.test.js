import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {exhaustiveCargoSelection} from '../src/workshop-check-every-cargo-combination-that-fits-the-cart.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=exhaustiveCargoSelection;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.cover.run([trials.cover.answer].flat()).plot.rows.map(r=>r[2]),["5","6","8","4"]);
 assert.deepEqual(trials.valid.run([trials.valid.answer].flat()).plot.rows.map(r=>r[2]),["11","10","13","8"]);
 assert.deepEqual(trials.growth.run([trials.growth.answer].flat()).plot.rows.map(r=>r[2]),["16","32","1024"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-every-cargo-combination-that-fits-the-cart';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-the-two-small-patterns-into-one-spectrum"]),false);
 assert.equal(visible(["workshop-improve-the-valley-plan-by-combining-differences"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(exhaustiveCargoSelection).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-every-cargo-combination-that-fits-the-cart";
 const trials=[[[["next","run"],"調べた組 1 / 16"],[["rest","run"],"調べた組 16 / 16"]],[[["cloth","tools","weigh","run"],"重さ 6"],[["tools","oil","weigh","run"],"価値 11"]],[[["four","count","run"],"調べた組 16通り"],[["five","count","run"],"調べた組 32通り"],[["ten","count","run"],"調べた組 1024通り"]]];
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
