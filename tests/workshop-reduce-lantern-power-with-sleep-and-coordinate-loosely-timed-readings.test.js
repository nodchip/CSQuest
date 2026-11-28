import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedDutyCycleAndSynchronization} from '../src/workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedDutyCycleAndSynchronization;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["40mWを５％の時間","1mWを95％の時間","状態を変える時の費用や他の部品は含めない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["少し遅れても、時点と番号を保持して正しい順で扱う","書く途中の値を読まず、準備できたものだけ渡す","まとめる処理より早い締切があり、別に確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop"]),false);
 assert.equal(visible(["workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedDutyCycleAndSynchronization).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
