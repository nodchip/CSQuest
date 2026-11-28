import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRestoreTheRecordAndResumeSafelyTrials} from '../src/workshop-restore-the-record-and-resume-safely.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRestoreTheRecordAndResumeSafelyTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.database.run([trials.database.answer].flat()).plot.rows.map(r=>r[2]),["0","3"]);
 assert.deepEqual(trials.safe.run([trials.safe.answer].flat()).plot.rows.map(r=>r[0]),["装置の状態が分からない","通常の作業が進んだ知らせが届く","故障から戻った"]);
 assert.deepEqual(trials.watch.run([trials.watch.answer].flat()).plot.rows.map(r=>r[2]),["正常だが3刻で異常と判断","試行中に異常と判断しない"]);
 assert.deepEqual(trials.difference.run([trials.difference.answer].flat()).plot.rows.map(r=>r[0]),["台帳の取引","物を動かす道具","どちらの仕事でも必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-the-record-and-resume-safely';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-memory-before-the-next-error"]),false);
 assert.equal(visible(["workshop-check-the-catalog-before-reopening"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRestoreTheRecordAndResumeSafelyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
