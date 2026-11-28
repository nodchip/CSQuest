import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLettersInSharedRecordsTrials} from '../src/workshop-letters-in-shared-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLettersInSharedRecordsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.measurements.run([trials.measurements.answer].flat()).plot.rows.map(r=>r[1]),["1","3","2","3","11"]);
 assert.deepEqual(trials.measurements.run([trials.measurements.answer].flat()).plot.rows.map(r=>r[2]),["1","1","1","2","3"]);
 assert.deepEqual(trials.measurements.run([trials.measurements.answer].flat()).plot.rows.map(r=>r[3]),["1","1","1","1","1"]);
 assert.deepEqual(trials.transport.run([trials.transport.answer].flat()).plot.rows.map(r=>r[2]),["灯花","café","UTF-8として読めない"]);
 assert.deepEqual(trials.equality.run([trials.equality.answer].flat()).plot.rows.map(r=>r[1]),["異なる","同じ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-letters-in-shared-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inclusive-languages')?.available.includes(id)??false;
 assert.equal(visible(["workshop-readable-structure-and-formats"]),false);
 assert.equal(visible(["workshop-names-and-roles"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLettersInSharedRecordsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
