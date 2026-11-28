import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFinishTheTableWithFewerPageLoadsTrials} from '../src/workshop-finish-the-table-with-fewer-page-loads.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFinishTheTableWithFewerPageLoadsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.working.run([trials.working.answer].flat()).plot.rows.map(r=>r[2]),["9回","3回"]);
 assert.deepEqual(trials.policies.run([trials.policies.answer].flat()).plot.rows.map(r=>r[2]),["10回","8回","6回"]);
 assert.deepEqual(trials.allocation.run([trials.allocation.answer].flat()).plot.rows.map(r=>r[0]),["両方を同時に進める","一つの仕事を待たせる","他の仕事から枠を移す"]);
 assert.deepEqual(trials.traversal.run([trials.traversal.answer].flat()).plot.rows.map(r=>r[1]),["4回","16回","4回"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-finish-the-table-with-fewer-page-loads';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-memory-for-each-job')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-only-authorized-pages"]),false);
 assert.equal(visible(["workshop-fit-the-busy-ledgers-in-fast-memory"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFinishTheTableWithFewerPageLoadsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
