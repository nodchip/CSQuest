import test from 'node:test';
import assert from 'node:assert/strict';
import {extractSharedRuleWithoutChangingPublicBehavior} from '../src/workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=extractSharedRuleWithoutChangingPublicBehavior;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["同じ検査","受け付けた数×３","同じ結果"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["0、2、4の3通り","−1、0、1、2、4、5、1.5の7通り","料金2と3の2通り、計42ケースを修正前後で比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-an-undocumented-ordering-assumption-before-changing-a-list"]),false);
 assert.equal(visible(["workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(extractSharedRuleWithoutChangingPublicBehavior).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
