import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSumAndCarryGatesTrials} from '../src/workshop-sum-and-carry-gates.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSumAndCarryGatesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.truth.run([trials.truth.answer].flat()).plot.rows.map(r=>r[1]),["0","1","1","0","1","0","0","1"]);
 assert.deepEqual(trials.products.run([trials.products.answer].flat()).plot.rows.map(r=>r[1]),["¬A∧B∧C","A∧¬B∧C","A∧B∧¬C","A∧B∧C"]);
 assert.deepEqual(trials.simplify.run([trials.simplify.answer].flat()).plot.rows.map(r=>r[2]),["0","0","0","1","0","1","1","1"]);
 assert.deepEqual(trials.build.run([trials.build.answer].flat()).plot.rows.map(r=>r[3]),["一致","一致","一致","一致","一致","一致","一致","一致"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-sum-and-carry-gates';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='computer-building-blocks')?.available.includes(id)??false;
 assert.equal(visible(["workshop-letters-in-shared-records"]),false);
 assert.equal(visible(["workshop-parts-of-a-computer"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSumAndCarryGatesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-sum-and-carry-gates";
 const trials=[[[["run"],"この桁 1、次の桁 0"],[["b:on","run"],"この桁 0、次の桁 1"],[["a:on","run"],"この桁 1、次の桁 1"]],[[["add:011","run"],"足りない行 101、110、111"],[["add:101","add:110","add:111","run"],"足りない行 なし"]],[[["run"],"合わない行 001"],[["form:pairs","run"],"合わない行 なし"]],[[["run"],"八通りのうち合った数 5"],[["p:XOR","sum:XOR","run"],"八通りのうち合った数 8"]]];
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
