import test from 'node:test';
import assert from 'node:assert/strict';
import {sharedRecordLifetime} from '../src/workshop-keep-the-scroll-while-someone-is-still-reading-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sharedRecordLifetime;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.taken.run([trials.taken.answer].flat()).plot.rows.map(r=>r[2]),["値42","値42","値42"]);
 assert.deepEqual(trials.late.run([trials.late.answer].flat()).plot.rows.map(r=>r[1]),["すでに手放した","持っていない","位置の手がかりだけ"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[2]),["参照の取得・解放や循環","回収が遅れる場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-scroll-while-someone-is-still-reading-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-how-many-letters-a-small-counter-can-keep"]),false);
 assert.equal(visible(["workshop-take-both-drawer-keys-in-the-same-order"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(sharedRecordLifetime).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
