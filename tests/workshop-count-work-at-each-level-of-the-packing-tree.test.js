import test from 'node:test';
import assert from 'node:assert/strict';
import {packingRecurrenceCases} from '../src/workshop-count-work-at-each-level-of-the-packing-tree.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=packingRecurrenceCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.recurrences.run([trials.recurrences.answer].flat()).plot.rows.map(r=>r[3]),["T(n) = T(n/2) + 1","T(n) = 2T(n/2) + n","T(n) = 4T(n/2) + n"]);
 assert.deepEqual(trials.tree.run([trials.tree.answer].flat()).plot.rows.map(r=>r[3]),[1,6,28,120]);
 assert.deepEqual(trials.compareExponents.run([trials.compareExponents.answer].flat()).plot.rows.map(r=>r[3]),["Θ(log n)","Θ(n log n)","Θ(n²)","Θ(n)"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-work-at-each-level-of-the-packing-tree';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-clause-tokens-into-a-graph-puzzle"]),false);
 assert.equal(visible(["workshop-compare-work-that-outgrows-or-falls-below-a-baseline"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(packingRecurrenceCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
