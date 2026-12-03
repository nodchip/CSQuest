import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="workshop-substitute-workshop-components-and-compare-three-integration-orders";
 const trials=[[[["run"],"窓口の返事 成功を知らせる"],[["record:decline","run"],"控えは見つからなかったと知らせる"],[["tool:check","record:ready","run"],"渡した回数 1回"],[["tool:book","run"],"入った記録の数 1件"]],[[["run"],"後から正式の伝令に替える"],[["order:bottom","run"],"窓口の代わりに伝令へ札を渡す"],[["order:middle","run"],"中の受け渡しを合わせる"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
