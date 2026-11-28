import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopAttributionAndTrust} from '../src/workshop-compare-shapley-contributions-with-a-local-model-explanation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopAttributionAndTrust;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.shapley.run([trials.shapley.answer].flat()).plot.rows.map(r=>r[3]),["B も入れ5","A も入れ5"]);
 assert.deepEqual(trials.lime.run([trials.lime.answer].flat()).plot.rows.map(r=>r[2]),["近い","現在の位置","近い","遠い"]);
 assert.deepEqual(trials.trust.run([trials.trust.answer].flat()).plot.rows.map(r=>r[2]),["寄与がどう変わるか","近くで元の模型をよく表すか","出力の誤り、訂正の道、説明の理解"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-shapley-contributions-with-a-local-model-explanation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-explain-fairness-and-privacy-from-sampling-through-reporting"]),false);
 assert.equal(visible(["workshop-check-data-and-model-license-conditions-before-using-or-sharing-them"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopAttributionAndTrust).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
