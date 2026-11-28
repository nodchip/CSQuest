import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceOwnershipTransfer} from '../src/workshop-pass-the-instrument-to-one-responsible-workbench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=resourceOwnershipTransfer;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.transfer.run([trials.transfer.answer].flat()).plot.rows.map(r=>r[2]),["西","東","次に借りる係"]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[1]),["使用中は計測器を保持する","計測器を処理して返す","返されたことを確認して借りる"]);
 assert.deepEqual(trials.borrow.run([trials.borrow.answer].flat()).plot.rows.map(r=>r[1]),["資源の寿命と返却を受け持つ","所有側が保っている間の操作だけができる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pass-the-instrument-to-one-responsible-workbench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-publish-a-new-record-without-changing-the-copy-being-read"]),false);
 assert.equal(visible(["workshop-see-who-can-finish-while-the-shared-work-progresses"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(resourceOwnershipTransfer).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
