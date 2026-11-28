import test from 'node:test';
import assert from 'node:assert/strict';
import {testDoublesAndIntegrationOrders} from '../src/workshop-substitute-workshop-components-and-compare-three-integration-orders.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=testDoublesAndIntegrationOrders;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["呼び出した側が応答に対応できるか","渡した情報、回数や順序が契約どおりか","メモリーでの状態変化と呼び出した結果"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["まだない下側を代役にする","上側を呼ぶ試験の道具を作る","中間の約束を共有し、最後に境目を検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-substitute-workshop-components-and-compare-three-integration-orders';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-catch-a-reservation-error-and-release-the-desk-in-every-case"]),false);
 assert.equal(visible(["workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(testDoublesAndIntegrationOrders).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
