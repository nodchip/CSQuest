import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopHypothesisError} from '../src/workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopHypothesisError;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.ambiguity.run([trials.ambiguity.answer].flat()).plot.rows.map(r=>r[3]),["2","4"]);
 assert.deepEqual(trials.bias.run([trials.bias.answer].flat()).plot.rows.map(r=>r[2]),["元の値を調べ、求めたい区別に要る情報を足す","別の順や探索の量で確認","訓練と試験の条件を比較"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[2]),["条件によっては最後まで追える","停止問題の一般の判定器が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle"]),false);
 assert.equal(visible(["workshop-choose-the-learning-style-and-tell-ai-from-deep-learning"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopHypothesisError).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
