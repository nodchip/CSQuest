import test from 'node:test';
import assert from 'node:assert/strict';
import {devicesSenseAndDo} from '../src/workshop-match-the-devices-to-what-they-sense-and-do.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=devicesSenseAndDo;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.devices.run([trials.devices.answer].flat()).plot.rows.map(r=>r[0]),["キーボード","マウスやタッチのセンサー","カメラや温度センサー","画面、スピーカー、モーター"]);
 assert.deepEqual(trials.events.run([trials.events.answer].flat()).plot.rows.map(r=>r[2]),["keyはa","keyはA","文字入力を確定し、画面にaAを表示"]);
 assert.deepEqual(trials.sensor.run([trials.sensor.answer].flat()).plot.rows.map(r=>r[2]),["単位、採った時刻、有効な値か","48では閉じたまま、52なら開ける条件","指定した動きまで実行できたか","読んだ値、出した指示、成功したか"]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[1]),["どちらでも同じ受付の操作にできる","古い値、新しい値、異常を見分ける","表示の値と機械の実行を区別する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-the-devices-to-what-they-sense-and-do';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-status-before-taking-the-parcel"]),false);
 assert.equal(visible(["workshop-choose-which-bell-to-answer-first"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(devicesSenseAndDo).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
