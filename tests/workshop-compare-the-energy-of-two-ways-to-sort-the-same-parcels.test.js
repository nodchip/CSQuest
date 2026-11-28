import test from 'node:test';
import assert from 'node:assert/strict';
import {parcelEnergyTimeCases} from '../src/workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parcelEnergyTimeCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.energy.run([trials.energy.answer].flat()).plot.rows.map(r=>r[3]),["0.60 Wh","0.30 Wh"]);
 assert.deepEqual(trials.running.run([trials.running.answer].flat()).plot.rows.map(r=>r[2]),["1.80 kWh","0.90 kWh","0.90 kWh"]);
 assert.deepEqual(trials.life.run([trials.life.answer].flat()).plot.rows.map(r=>r[1]),["同じ荷物を正しく仕分けたか","運転以外に使う電力と装置の交換・製造","電源による排出原単位と、配達を待つ人への影響"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-algorithms-for-the-people-who-use-them')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-who-can-receive-supplies-and-challenge-a-decision"]),false);
 assert.equal(visible(["workshop-count-the-votes-without-revealing-an-individual-answer"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parcelEnergyTimeCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
