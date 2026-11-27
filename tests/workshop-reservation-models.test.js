import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReservationModelsTrials} from '../src/workshop-reservation-models.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReservationModelsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.ok(trials.modes.run([1]).plot.rows.every(r=>r[2]==='受理 → 受理 → 受理 → 不足'&&r[3]==='0'));
 assert.deepEqual(trials.functional.run([0]).plot.rows.map(r=>r.slice(2)),[['初回','1'],['再送','1'],['初回','0'],['初回','0']]);
 assert.deepEqual(trials.independence.run([2]).plot.rows.map(r=>r.slice(1)),[['受理','受理','2'],['受理','不足','1']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reservation-models';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-packet-load"]),false);
 assert.equal(visible(["workshop-compute-places"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReservationModelsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
