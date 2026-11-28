import test from 'node:test';
import assert from 'node:assert/strict';
import {mixedLibrarySearchCases} from '../src/workshop-count-the-search-when-some-orders-are-missing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mixedLibrarySearchCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.firstAndLast.run([trials.firstAndLast.answer].flat()).plot.rows.map(r=>r[2]),[1,8,8]);
 assert.deepEqual(trials.uniform.run([trials.uniform.answer].flat()).plot.rows.map(r=>r[2]),["36 ÷ 8 = 4.5回","1回"]);
 assert.deepEqual(trials.withMisses.run([trials.withMisses.answer].flat()).plot.rows.map(r=>r[3]),["3.375回","2回"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-the-search-when-some-orders-are-missing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-which-trails-cross-a-random-two-color-split"]),false);
 assert.equal(visible(["workshop-review-why-each-method-fits-its-problem"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(mixedLibrarySearchCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
