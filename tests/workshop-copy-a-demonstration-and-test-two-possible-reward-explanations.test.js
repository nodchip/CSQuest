import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopDemonstrationRewards} from '../src/workshop-copy-a-demonstration-and-test-two-possible-reward-explanations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopDemonstrationRewards;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.imitate.run([trials.imitate.answer].flat()).plot.rows.map(r=>r[2]),["その状態で選んだ行動","そこから取った行動"]);
 assert.deepEqual(trials.infer.run([trials.infer.answer].flat()).plot.rows.map(r=>r[2]),["費用４","費用４"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["回り道４歩"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-copy-a-demonstration-and-test-two-possible-reward-explanations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-update-values-and-improve-a-policy-on-the-same-two-state-map"]),false);
 assert.equal(visible(["workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopDemonstrationRewards).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
