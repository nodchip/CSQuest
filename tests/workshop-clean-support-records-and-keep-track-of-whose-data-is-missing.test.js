import test from 'node:test';
import assert from 'node:assert/strict';
import {SupportRecordsPreparation} from '../src/workshop-clean-support-records-and-keep-track-of-whose-data-is-missing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=SupportRecordsPreparation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.clean.run([trials.clean.answer].flat()).plot.rows.map(r=>r[2]),["日を基準に数える","２日相当に換算","不明の印を残す"]);
 assert.deepEqual(trials.split.run([trials.split.answer].flat()).plot.rows.map(r=>r[2]),["入力候補","評価や訓練の正解","評価する前に訓練分だけで決める"]);
 assert.deepEqual(trials.cover.run([trials.cover.answer].flat()).plot.rows.map(r=>r[3]),["16","4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-clean-support-records-and-keep-track-of-whose-data-is-missing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-train-and-check-a-convolutional-network-on-written-digits"]),false);
 assert.equal(visible(["workshop-define-an-ai-assistance-task-around-need-and-check-its-performance"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(SupportRecordsPreparation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
