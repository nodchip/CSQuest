import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSaveAnOlderVersionInASeparatePlaceTrials} from '../src/workshop-save-an-older-version-in-a-separate-place.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSaveAnOlderVersionInASeparatePlaceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,1,2]);
 assert.deepEqual(trials.layout.run([trials.layout.answer].flat()).plot.rows.map(r=>r[2]),["26刻","4刻"]);
 assert.deepEqual(trials.structures.run([trials.structures.answer].flat()).plot.rows.map(r=>r[0]),["探索の索引","範囲を表すエクステントの表","書込みで複製するスナップショット"]);
 assert.deepEqual(trials.backup.run([trials.backup.answer].flat()).plot.rows.map(r=>r[1]),["8","4","ok"]);
 assert.deepEqual(trials.requirements.run([trials.requirements.answer].flat()).plot.rows.map(r=>r[0]),["同じ装置から以前の版に戻す","書庫の装置が壊れても記録を戻す","小さい記録を頻繁に更新する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-save-an-older-version-in-a-separate-place';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-a-name-to-the-right-ledger"]),false);
 assert.equal(visible(["workshop-open-different-shelves-through-one-place"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSaveAnOlderVersionInASeparatePlaceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
