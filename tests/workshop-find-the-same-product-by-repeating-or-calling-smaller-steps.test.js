import test from 'node:test';
import assert from 'node:assert/strict';
import {iterationAndRecursionTradeoff} from '../src/workshop-find-the-same-product-by-repeating-or-calling-smaller-steps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=iterationAndRecursionTradeoff;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.iterate.run([trials.iterate.answer].flat()).plot.rows.map(r=>r[2]),["1","2、次に6","24"]);
 assert.deepEqual(trials.recursion.run([trials.recursion.answer].flat()).plot.rows.map(r=>r[2]),["6に4を掛け、24","2に3を掛け、6","1"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[2]),["どこから始まりどこで止めるか","深くなると記録の量が変わる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-the-same-product-by-repeating-or-calling-smaller-steps';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them"]),false);
 assert.equal(visible(["workshop-stop-exploring-a-branch-that-cannot-improve-the-answer"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(iterationAndRecursionTradeoff).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
