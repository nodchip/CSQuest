import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateRobotBiasMitigation} from '../src/workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateRobotBiasMitigation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["２／100から２／100","５／20から１／20","不要な停止は１／50から６／50"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["画像と言葉を手がかりに、写真付きの箱を仕分ける方式","調べた指示全体では性別の条件で箱を置く率に約10ポイントの差があり、人種の条件でも差が出た","偏りの監査自体はシミュレーション。公共の場でそのまま使えると示した結果ではない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations"]),false);
 assert.equal(visible(["workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateRobotBiasMitigation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
