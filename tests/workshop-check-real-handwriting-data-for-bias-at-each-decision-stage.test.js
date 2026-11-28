import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLearningEthics} from '../src/workshop-check-real-handwriting-data-for-bias-at-each-decision-stage.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLearningEthics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.records.run([trials.records.answer].flat()).plot.rows.map(r=>r[2]),["分類の手本","同じ三つの数字の評価"]);
 assert.deepEqual(trials.bias.run([trials.bias.answer].flat()).plot.rows.map(r=>r[2]),["元の対象と標本を比較","処理を変えて同じ試験で比較","数字・書き方ごとに件数と誤りを示す"]);
 assert.deepEqual(trials.impact.run([trials.impact.answer].flat()).plot.rows.map(r=>r[2]),["札を見て手で直せるようにする","書き方ごとの誤りと未確定の件数を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-real-handwriting-data-for-bias-at-each-decision-stage';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed"]),false);
 assert.equal(visible(["workshop-trace-a-readable-model-and-find-what-it-cannot-see"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLearningEthics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
