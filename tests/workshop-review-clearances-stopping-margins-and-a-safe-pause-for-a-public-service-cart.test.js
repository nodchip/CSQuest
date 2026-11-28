import test from 'node:test';
import assert from 'node:assert/strict';
import {planPublicRobotRisk} from '../src/workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=planPublicRobotRisk;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["１m","１m","1.5m"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["運行を保留し、歩行者の経路を確保する","状況が変わったときに運行制限や停止が効くか確認","人が停止状態を知れ、手動で安全に扱い、異常を報告できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation"]),false);
 assert.equal(visible(["workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(planPublicRobotRisk).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
