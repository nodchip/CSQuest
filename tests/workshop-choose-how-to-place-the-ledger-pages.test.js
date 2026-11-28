import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseHowToPlaceTheLedgerPagesTrials} from '../src/workshop-choose-how-to-place-the-ledger-pages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseHowToPlaceTheLedgerPagesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.allocate.run([trials.allocate.answer].flat()).plot.rows.map(r=>r[1]),["置けない","置ける","置ける"]);
 assert.deepEqual(trials.fileTable.run([trials.fileTable.answer].flat()).plot.rows.map(r=>r[1]),["0→2→4→5","0→2→4→5","0→2→4→5"]);
 assert.deepEqual(trials.names.run([trials.names.answer].flat()).plot.rows.map(r=>r[0]),["一つの一覧に名前を置く","ディレクトリを階層に分ける","メタデータの番号や場所"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[0]),["大きな台帳を長く順番に読む","よく離れた区画を読む","小さな装置で順番に読む"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-place-the-ledger-pages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='organize-the-workshop-files')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-ledger-with-the-right-mode"]),false);
 assert.equal(visible(["workshop-find-the-file-behind-the-shared-path"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseHowToPlaceTheLedgerPagesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
