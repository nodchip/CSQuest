import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReadTheLedgerWithTheRightModeTrials} from '../src/workshop-read-the-ledger-with-the-right-mode.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReadTheLedgerWithTheRightModeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.parts.run([trials.parts.answer].flat()).plot.rows.map(r=>r[0]),["ファイルの内容","メタデータ","ディレクトリの項目","開いたときの状態"]);
 assert.deepEqual(trials.modes.run([trials.modes.answer].flat()).plot.rows.map(r=>r[0]),["rb（読み取り）","ab（追記）","wb（書き込み）","xb（新規作成）"]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[1]),["同じファイルの識別子、同じ大きさと更新時刻","AB","ABCDE","Z","FileExistsError"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[0]),["読むだけの仕事","日ごとの新しい報告を作る","古い台帳で新しい注文を残す","使い終えたファイル"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-ledger-with-the-right-mode';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='organize-the-workshop-files')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-one-request-to-different-machines"]),false);
 assert.equal(visible(["workshop-recover-a-delivery-without-duplicating-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReadTheLedgerWithTheRightModeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
