import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedSensorActuatorLantern} from '../src/workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedSensorActuatorLantern;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["暗いので点ける","前の状態を保つ","十分明るいので消す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["規定の範囲、単位、今の値かを確かめる","この模型では未確認へ移り、制御できたと扱わない","灯りへの出力と、実際に点灯したかの観測は別に確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output"]),false);
 assert.equal(visible(["workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedSensorActuatorLantern).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {lanternSampleStatus} from '../src/workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band.js';

test('the model indicator follows its measured samples and retains state inside the band',()=>{
 const samples=[300,400,460,-1];
 let state='off';
 assert.deepEqual(samples.map(sample=>state=lanternSampleStatus(sample,state)),['on','on','off','unknown']);
 for(const sample of [350,450]){
  assert.equal(lanternSampleStatus(sample,'on'),'on');
  assert.equal(lanternSampleStatus(sample,'off'),'off');
 }
 assert.equal(lanternSampleStatus(1024,'on'),'unknown');
});
