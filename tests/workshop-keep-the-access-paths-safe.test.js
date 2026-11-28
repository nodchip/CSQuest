import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTheAccessPathsSafeTrials} from '../src/workshop-keep-the-access-paths-safe.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTheAccessPathsSafeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.goals.run([trials.goals.answer].flat()).plot.rows.map(r=>r[0]),["機密性","完全性","可用性"]);
 assert.deepEqual(trials.load.run([trials.load.answer].flat()).plot.rows.map(r=>r[0]),["CPUの時間","記憶","ディスクの空き"]);
 assert.deepEqual(trials.cap.run([trials.cap.answer].flat()).plot.rows.map(r=>r[1]),["20％","20％","この実験では未測定"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[0]),["受付の書込み権と集計の読取り権","集計に負荷が集中する場合","利用量の警告と回復"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-access-paths-safe';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-and-its-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reserve-the-last-item-once"]),false);
 assert.equal(visible(["workshop-choose-how-to-guard-shared-drawers"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepTheAccessPathsSafeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
