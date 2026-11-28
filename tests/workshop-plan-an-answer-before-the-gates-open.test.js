import test from 'node:test';
import assert from 'node:assert/strict';
import {gateBudgetComparisonCases} from '../src/workshop-plan-an-answer-before-the-gates-open.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gateBudgetComparisonCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.shift.run([trials.shift.answer].flat()).plot.rows.map(r=>r[2]),["約10.49秒","約2時間59分"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[2]),["この見積もりでは1分を超える","条件に合う手順と実装時間を確認","最適の保証と締切のどちらを求めるか相談"]);
 assert.deepEqual(trials.tell.run([trials.tell.answer].flat()).plot.rows.map(r=>r[1]),["この見積もりが置いた処理能力","この模型で全候補を調べる作業の増え方の上界","必要な締切"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-an-answer-before-the-gates-open';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-powers-subsets-and-parade-orders"]),false);
 assert.equal(visible(["workshop-shorten-a-lookup-through-the-orchard"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(gateBudgetComparisonCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
