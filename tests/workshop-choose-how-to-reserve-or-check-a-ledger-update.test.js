import test from 'node:test';
import assert from 'node:assert/strict';
import {transactionConcurrencyControl} from '../src/workshop-choose-how-to-reserve-or-check-a-ledger-update.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=transactionConcurrencyControl;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["版1になった","記録は変わらなかった"]);
 assert.deepEqual(trials.reserve.run([trials.reserve.answer].flat()).plot.rows.map(r=>r[2]),["まだ予約できない","予約して新しい値を確認できる"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[1]),["読み直しや計算し直す回数が増える場合","書き手の順を調整し、待つ場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-reserve-or-check-a-ledger-update';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pass-the-instrument-to-one-responsible-workbench"]),false);
 assert.equal(visible(["workshop-choose-who-may-read-and-who-must-wait-to-write"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(transactionConcurrencyControl).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
