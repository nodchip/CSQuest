import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReadTheNewLedgerFromAcrossTheValleyTrials} from '../src/workshop-read-the-new-ledger-from-across-the-valley.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReadTheNewLedgerFromAcrossTheValleyTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.need.run([trials.need.answer].flat()).plot.rows.map(r=>r[0]),["同じ名前から共有の記録を使う","手元に控えを持って読取りを速くする","別々の利用者が記録を更新する"]);
 assert.deepEqual(trials.open.run([trials.open.answer].flat()).plot.rows.map(r=>r[1]),["1","1","1","2"]);
 assert.deepEqual(trials.protocols.run([trials.protocols.answer].flat()).plot.rows.map(r=>r[0]),["NFSv4.1","SMB 2.1／3.x","どちらにも必要な確認"]);
 assert.deepEqual(trials.partition.run([trials.partition.answer].flat()).plot.rows.map(r=>r[0]),["通信が切れている間に読んだ","別の場所で変更が終わったか分からない","別の権限の利用者が開く"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-new-ledger-from-across-the-valley';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-the-right-view-of-a-file"]),false);
 assert.equal(visible(["workshop-recover-the-last-committed-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReadTheNewLedgerFromAcrossTheValleyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
