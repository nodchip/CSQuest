import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRecoverTheLastCommittedLedgerTrials} from '../src/workshop-recover-the-last-committed-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRecoverTheLastCommittedLedgerTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.journal.run([trials.journal.answer].flat()).plot.rows.map(r=>r[1]),["割当てが途中","古い状態","新しい状態","新しい状態"]);
 assert.deepEqual(trials.log.run([trials.log.answer].flat()).plot.rows.map(r=>r[1]),["古い版","古い版","新しい版"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[0]),["ジャーナリング","ログ構造ファイルシステム","古い記録の回収"]);
 assert.deepEqual(trials.claims.run([trials.claims.answer].flat()).plot.rows.map(r=>r[0]),["管理情報の一部の途中で中断","本文の書込みの途中","装置そのものが壊れた"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-recover-the-last-committed-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-save-an-older-version-in-a-separate-place"]),false);
 assert.equal(visible(["workshop-use-the-right-view-of-a-file"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRecoverTheLastCommittedLedgerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
