import test from 'node:test';
import assert from 'node:assert/strict';
import {privateSpatialDataExport} from '../src/workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=privateSpatialDataExport;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.minimize.run([trials.minimize.answer].flat()).plot.rows.map(r=>r[2]),["案内に使う輪郭だけを残す","公開資料に入れない","目的、許可、保管と閲覧の範囲を決める"]);
 assert.deepEqual(trials.tags.run([trials.tags.answer].flat()).plot.rows.map(r=>r[2]),["公開する前に必要な範囲だけ残す","作った時刻と出所を調べる","場所とは別に権限を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions"]),false);
 assert.equal(visible(["workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(privateSpatialDataExport).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
