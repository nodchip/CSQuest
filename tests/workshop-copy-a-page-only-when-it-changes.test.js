import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCopyAPageOnlyWhenItChangesTrials} from '../src/workshop-copy-a-page-only-when-it-changes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCopyAPageOnlyWhenItChangesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.copy.run([trials.copy.answer].flat()).plot.rows.map(r=>r[2]),["7、7","7、7","7、9"]);
 assert.deepEqual(trials.mapping.run([trials.mapping.answer].flat()).plot.rows.map(r=>r[2]),["ABCD","ABCD","UVCD"]);
 assert.deepEqual(trials.nested.run([trials.nested.answer].flat()).plot.rows.map(r=>r[0]),["ゲスト仮想番地→ゲスト物理番地","ゲスト物理番地→実機の物理番地","変換の実行や再利用"]);
 assert.deepEqual(trials.trade.run([trials.trade.answer].flat()).plot.rows.map(r=>r[0]),["書込み時に複製","仮想化の二段階変換","大きいページを使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-copy-a-page-only-when-it-changes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-memory-for-each-job')?.available.includes(id)??false;
 assert.equal(visible(["workshop-fit-the-busy-ledgers-in-fast-memory"]),false);
 assert.equal(visible(["workshop-finish-the-table-with-fewer-page-loads"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCopyAPageOnlyWhenItChangesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
