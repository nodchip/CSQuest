import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFourOrdersAtTheCountersTrials} from '../src/workshop-four-orders-at-the-counters.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFourOrdersAtTheCountersTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.one.run([trials.one.answer].flat()).plot.rows.map(r=>r[3]),["4","8","12","16"]);
 assert.deepEqual(trials.multiple.run([trials.multiple.answer].flat()).plot.rows.map(r=>r[4]),["16","8","4"]);
 assert.deepEqual(trials.observed.run([trials.observed.answer].flat()).plot.rows.map(r=>r[1]),["1","1","2","2"]);
 assert.deepEqual(trials.observed.run([trials.observed.answer].flat()).plot.rows.map(r=>r[2]),["2件","2件","2件","2件"]);
 assert.deepEqual(trials.pipeline.run([trials.pipeline.answer].flat()).plot.rows.map(r=>r[3]),["6拍","9拍","12拍","15拍"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-four-orders-at-the-counters';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='clock-state-and-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-machines-keeping-their-place"]),false);
 assert.equal(visible(["workshop-count-the-same-panels"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFourOrdersAtTheCountersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
