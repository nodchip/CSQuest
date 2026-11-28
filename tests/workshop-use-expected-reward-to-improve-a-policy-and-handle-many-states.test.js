import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopPolicyGradient} from '../src/workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopPolicyGradient;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.expect.run([trials.expect.answer].flat()).plot.rows.map(r=>r[2]),["4","1"]);
 assert.deepEqual(trials.gradient.run([trials.gradient.answer].flat()).plot.rows.map(r=>r[2]),["制約の範囲で青の確率を上げる","経験からよい方向を見積もる"]);
 assert.deepEqual(trials.deep.run([trials.deep.answer].flat()).plot.rows.map(r=>r[2]),["各動きから得られそうな価値","各行動を取る確率","得た報酬、失敗や条件別の成績"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-balance-exploration-and-exploitation-and-model-a-gate-state"]),false);
 assert.equal(visible(["workshop-update-values-and-improve-a-policy-on-the-same-two-state-map"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopPolicyGradient).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
