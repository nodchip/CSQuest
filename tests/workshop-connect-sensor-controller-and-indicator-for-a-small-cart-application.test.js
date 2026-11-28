import test from 'node:test';
import assert from 'node:assert/strict';
import {robotSensePlanAct} from '../src/workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=robotSensePlanAct;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["床の明るさから印の観測を出す","観測の値と今の状態から動きを決める","決めた出力を受けて表示や移動を行う"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["止まり、地点の灯りを点ける","一つ先へ進む","止まり、確認が要ることを伝える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close"]),false);
 assert.equal(visible(["workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(robotSensePlanAct).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
