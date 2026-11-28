import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopBellmanPolicies} from '../src/workshop-update-values-and-improve-a-policy-on-the-same-two-state-map.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopBellmanPolicies;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.first.run([trials.first.answer].flat()).plot.rows.map(r=>r[3]),["終点","B","終点"]);
 assert.deepEqual(trials.value.run([trials.value.answer].flat()).plot.rows.map(r=>r[2]),["終点の価値０","Bの価値６に1/2"]);
 assert.deepEqual(trials.policy.run([trials.policy.answer].flat()).plot.rows.map(r=>r[2]),["A=2、B=6","A=3、B=6"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-update-values-and-improve-a-policy-on-the-same-two-state-map';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-train-a-shape-generator-and-check-its-variety"]),false);
 assert.equal(visible(["workshop-balance-exploration-and-exploitation-and-model-a-gate-state"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopBellmanPolicies).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
