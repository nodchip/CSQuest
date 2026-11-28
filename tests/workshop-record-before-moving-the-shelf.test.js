import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRecordBeforeMovingTheShelfTrials} from '../src/workshop-record-before-moving-the-shelf.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRecordBeforeMovingTheShelfTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[1,2,0,3],0,2]);
 assert.deepEqual(trials.plain.run([trials.plain.answer].flat()).plot.rows.map(r=>r[3]),["更新前の状態","空き表と番号が食い違う","更新後の状態"]);
 assert.deepEqual(trials.journal.run([trials.journal.answer].flat()).plot.rows.map(r=>r[1]),["適用しない","適用しない","適用する","適用する","適用する","適用しない"]);
 assert.deepEqual(trials.journal.run([trials.journal.answer].flat()).plot.rows.map(r=>r[2]),["更新前の状態","更新前の状態","更新後の状態","更新後の状態","更新後の状態","更新後の状態"]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[2]),["4 / 0","1 / 3"]);
 assert.deepEqual(trials.storage.run([trials.storage.answer].flat()).plot.rows.map(r=>r[0]),["棚の管理を途中で止める","台帳の二つの値は常に組で更新したい","保存装置そのものや台帳の過去版を失う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-record-before-moving-the-shelf';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-repair-the-altered-mark"]),false);
 assert.equal(visible(["workshop-keep-a-spare-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRecordBeforeMovingTheShelfTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
