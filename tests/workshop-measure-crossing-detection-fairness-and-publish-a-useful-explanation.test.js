import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateFairCartDecisions} from '../src/workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateFairCartDecisions;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["２／100回＝２％","５／20回＝25％","人の動き、服、周囲の物、検査方法や検査した人が同じか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["判断に使う観測と止まる条件。確かめていない場所も示す","試した条件と数、調べること、確かめるまでの運用の制限","修正を確認する担当と、利用者からの連絡の受取先"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress"]),false);
 assert.equal(visible(["workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateFairCartDecisions).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
