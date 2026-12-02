import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileSpecificationsAndTests} from '../src/workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileSpecificationsAndTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["選んだ港と、使う操作を見つけられる","保存した案内の時点が分かる","予約の状態を確認し、勝手に二度送らない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["単体試験で失敗も繰り返す","エミュレーター等と対象の実機を適宜使う","応答を制御した試験と、実際の通信の違いを確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device"]),false);
 assert.equal(visible(["workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileSpecificationsAndTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart";
 const trials=[[[["choose","rotate","run"],"選んだ港 西の港"],[["revoke","run"],"場所を使う許可 なくても港を選べる"],[["ask","cut","restart","run"],"開き直したとき 申し込みは一件、返事待ち"]],[[["observe","run"],"控え 同じ入力から同じ時刻を得た"],[["sim","rotate","observe","run"],"控え 狭い画面と許可なしを再現した"],[["field","weak","observe","run"],"控え 波止場の回線条件は現地で別に測る"]]];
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
