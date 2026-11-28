import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAllocationWithProofTrials} from '../src/workshop-allocation-with-proof.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAllocationWithProofTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.results.run([trials.results.answer].flat()).plot.rows.map(r=>r[2]),["4","4","0","4"]);
 assert.deepEqual(trials.results.run([trials.results.answer].flat()).plot.rows.map(r=>r[3]),["0","3","0","0"]);
 assert.deepEqual(trials.failures.run([trials.failures.answer].flat()).plot.rows.map(r=>r[3]),["合う","希望を超えた","合う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-allocation-with-proof';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-practice')?.available.includes(id)??false;
 assert.equal(visible(["workshop-same-choice-after-mapping"]),false);
 assert.equal(visible(["workshop-one-worker-at-a-time"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopAllocationWithProofTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
