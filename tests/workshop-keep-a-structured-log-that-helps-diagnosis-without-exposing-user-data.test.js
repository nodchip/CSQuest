import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {structuredReservationLogsAndPrivacy} from '../src/workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=structuredReservationLogsAndPrivacy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["時刻、処理の識別子、結果と分類","原因の集計に要らない内容は共有の記録に入れない","同じ処理の結果を追える識別子"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["資料の取得で失敗、まだ未確定","再び取得し確認済み","通常どおり一回で受理"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-user-text-from-its-interpreter-and-protect-managed-records"]),false);
 assert.equal(visible(["workshop-catch-a-reservation-error-and-release-the-desk-in-every-case"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(structuredReservationLogsAndPrivacy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data";
 const trials=[[[["run"],"控えにある名前 ミナ"],[["fields:small","run"],"控えにある名前 書かれていない"],[["card:white","run"],"人数が空欄だった"]],[[["run"],"返事の順 未確定 → 確認済み"],[["card:green","run"],"読めた回数 1回"],[["card:white","run"],"返事の順 受け付けず"]]];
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
