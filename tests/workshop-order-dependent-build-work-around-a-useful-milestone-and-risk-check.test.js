import test from 'node:test';
import assert from 'node:assert/strict';
import {dependencyMilestoneAndRiskRetirement} from '../src/workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=dependencyMilestoneAndRiskRetirement;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["なし","A","A","BとC"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["接続先はまだ決まらず、利用できない","先の設計を変えるか判断できる","試した範囲で、伝令の一巡を見せられる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data"]),false);
 assert.equal(visible(["workshop-substitute-workshop-components-and-compare-three-integration-orders"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(dependencyMilestoneAndRiskRetirement).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
