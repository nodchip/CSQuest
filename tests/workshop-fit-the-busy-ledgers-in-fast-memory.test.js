import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFitTheBusyLedgersInFastMemoryTrials} from '../src/workshop-fit-the-busy-ledgers-in-fast-memory.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFitTheBusyLedgersInFastMemoryTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.hierarchy.run([trials.hierarchy.answer].flat()).plot.rows.map(r=>r[0]),["CPUの手元の控え","主記憶","SSDなどの記憶装置"]);
 assert.deepEqual(trials.average.run([trials.average.answer].flat()).plot.rows.map(r=>r[2]),["10.4 ns","6.4 ns","8.48 ns"]);
 assert.deepEqual(trials.speed.run([trials.speed.answer].flat()).plot.rows.map(r=>r[3]),["690 ns","665 ns","210 ns","185 ns"]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[2]),["6.15 ms","48.61 ms"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-fit-the-busy-ledgers-in-fast-memory';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-memory-for-each-job')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-where-each-page-is-kept"]),false);
 assert.equal(visible(["workshop-keep-only-authorized-pages"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFitTheBusyLedgersInFastMemoryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
