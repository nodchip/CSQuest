import test from 'node:test';
import assert from 'node:assert/strict';
import {privacyAndSafetyInLibraryTokens} from '../src/workshop-keep-a-library-token-useful-without-publishing-reader-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=privacyAndSafetyInLibraryTokens;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["照合に必要な情報を担当に限定","記録の全文を希望者が閲覧","違う番号の割当はしない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["書庫で本人を確かめて新しく発行","受け取りは番号だけで確定させない","別形式の案内と担当者の受け取り経路も用意"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-library-token-useful-without-publishing-reader-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accountability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-include-repair-and-disposal-when-choosing-a-guide-lantern"]),false);
 assert.equal(visible(["workshop-check-who-can-use-the-guilds-new-trail-map"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(privacyAndSafetyInLibraryTokens).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
