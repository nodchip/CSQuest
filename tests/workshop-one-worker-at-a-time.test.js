import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOneWorkerAtATimeTrials} from '../src/workshop-one-worker-at-a-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOneWorkerAtATimeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.states.run([trials.states.answer].flat()).plot.rows.map(r=>r[1]),["3","4"]);
 assert.deepEqual(trials.counterexample.run([trials.counterexample.answer].flat()).plot.rows.map(r=>r[1]),["空き","北","北、南"]);
 assert.deepEqual(trials.refinement.run([trials.refinement.answer].flat()).plot.rows.map(r=>r[1]),["空き","北","北","空き","南"]);
 assert.deepEqual(trials.refinement.run([trials.refinement.answer].flat()).plot.rows.map(r=>r[2]),["なし","北","北","なし","南"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-one-worker-at-a-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-practice')?.available.includes(id)??false;
 assert.equal(visible(["workshop-same-choice-after-mapping"]),false);
 assert.equal(visible(["workshop-preserved-receipts","workshop-possible-path-conditions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOneWorkerAtATimeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
