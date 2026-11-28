import test from 'node:test';
import assert from 'node:assert/strict';
import {remoteRegisteredMemory} from '../src/workshop-place-a-record-in-the-other-workshops-allowed-tray.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=remoteRegisteredMemory;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.registered.run([trials.registered.answer].flat()).plot.rows.map(r=>r[2]),["許可と範囲が合う転送","書き込みを受け付けない","登録した操作を使えない"]);
 assert.deepEqual(trials.notice.run([trials.notice.answer].flat()).plot.rows.map(r=>r[1]),["その転送の完了を知らせる、約束した範囲の情報","受け手に分かるよう知らせ、別に処理する"]);
 assert.deepEqual(trials.replicas.run([trials.replicas.answer].flat()).plot.rows.map(r=>r[2]),["各場所の写しと順序をどの条件でそろえるか","データが使える時刻や通知をどう扱うか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-place-a-record-in-the-other-workshops-allowed-tray';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-take-both-drawer-keys-in-the-same-order"]),false);
 assert.equal(visible(["workshop-keep-the-scroll-while-someone-is-still-reading-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(remoteRegisteredMemory).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
