import test from 'node:test';
import assert from 'node:assert/strict';
import {sensorLoggingMobile} from '../src/workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sensorLoggingMobile;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["軸ごとの加速度。センサーの種類で重力の扱いが変わる","回転の速さ。端末の向きの変化を知る助け","時刻・間隔・取付けの向きが揃っているか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["許可した値だけを、送る組の識別子とともに保存","同じ組の識別子に対して一回分を保存","保留を表示し、許された時と量で送る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline"]),false);
 assert.equal(visible(["workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(sensorLoggingMobile).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
