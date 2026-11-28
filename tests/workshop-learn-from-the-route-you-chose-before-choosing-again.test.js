import test from 'node:test';
import assert from 'node:assert/strict';
import {agentLearningFeedbackCases} from '../src/workshop-learn-from-the-route-you-chose-before-choosing-again.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=agentLearningFeedbackCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.bandit.run([trials.bandit.answer].flat()).plot.rows.map(r=>r[3]),["0.80","約0.67","次の試行で道の条件は同じと仮定"]);
 assert.deepEqual(trials.learning.run([trials.learning.answer].flat()).plot.rows.map(r=>r[2]),[2,4,3]);
 assert.deepEqual(trials.paradigms.run([trials.paradigms.answer].flat()).plot.rows.map(r=>r[1]),["案内の入力ごとに、見本の正しい応答がある","答えのついていない記録から、似た種類の集まり方を見つける","自分が選んだ手が状態や報酬を変えるので、経験から次の手を調整","選んだ手の報酬だけを観測し、ここでは次状態への影響を考えない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-learn-from-the-route-you-chose-before-choosing-again';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-helper-that-can-react-and-remember"]),false);
 assert.equal(visible(["workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(agentLearningFeedbackCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
