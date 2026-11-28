import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMakeRoomForTheNextLedgerTrials} from '../src/workshop-make-room-for-the-next-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMakeRoomForTheNextLedgerTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.fragmentation.run([trials.fragmentation.answer].flat()).plot.rows.map(r=>r[0]),["内部断片化","外部断片化","再配置で空きをまとめる"]);
 assert.deepEqual(trials.bitmap.run([trials.bitmap.answer].flat()).plot.rows.map(r=>r[2]),["ない","ある"]);
 assert.deepEqual(trials.list.run([trials.list.answer].flat()).plot.rows.map(r=>r[0]),["先頭から一つ確保","一つ返す","連続した区画が要る"]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[0]),["小さな記録を大量に保存","順に読む大きな記録","使う区画を頻繁に戻して再利用"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-room-for-the-next-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='organize-the-workshop-files')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-the-file-behind-the-shared-path"]),false);
 assert.equal(visible(["workshop-choose-how-to-place-the-ledger-pages"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMakeRoomForTheNextLedgerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
