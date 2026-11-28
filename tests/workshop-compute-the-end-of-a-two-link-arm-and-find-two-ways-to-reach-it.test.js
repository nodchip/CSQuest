import test from 'node:test';
import assert from 'node:assert/strict';
import {twoLinkRobotKinematics} from '../src/workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoLinkRobotKinematics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["右へ２、上は０","右へ０、上へ１","(0,0)"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["(0度,90度) と (約53.13度,−90度) の両方で届く","原点から距離４。二つの長さの合計３より遠い","肘の位置、障害物、関節が曲がれる範囲も確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits"]),false);
 assert.equal(visible(["workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(twoLinkRobotKinematics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
