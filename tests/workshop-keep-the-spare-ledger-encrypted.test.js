import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTheSpareLedgerEncryptedTrials} from '../src/workshop-keep-the-spare-ledger-encrypted.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTheSpareLedgerEncryptedTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[0]),["鍵を持たない側から記憶装置を見る","鍵を使える状態でファイルを開く","別の場所へ写しを作る"]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[1]),["workshop","拒否","拒否"]);
 assert.deepEqual(trials.levels.run([trials.levels.answer].flat()).plot.rows.map(r=>r[0]),["装置の区画の暗号化","ファイルシステムの暗号化","アプリでファイルを暗号化"]);
 assert.deepEqual(trials.keys.run([trials.keys.answer].flat()).plot.rows.map(r=>r[0]),["離れた場所へバックアップを置く","作業係が役を離れる","鍵を失う場合に備える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-spare-ledger-encrypted';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-recover-the-last-committed-ledger"]),false);
 assert.equal(visible(["workshop-read-the-new-ledger-from-across-the-valley"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepTheSpareLedgerEncryptedTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
