import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionalAndContinualPlansCases} from '../src/workshop-replan-from-the-ridge-when-the-next-road-closes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=conditionalAndContinualPlansCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.branches.run([trials.branches.answer].flat()).plot.rows.map(r=>r[1]),["門→橋→塔","門→峠→塔","判断に必要な通行の観測を確かめる"]);
 assert.deepEqual(trials.during.run([trials.during.answer].flat()).plot.rows.map(r=>r[1]),["前の出発地点は門だが、今の状態から始める","以前の残りの一手が使えない","新しい観測に合う経路を選べる"]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["書庫","書庫を出て塔へ行く","観測を再確認し、前提が確かになってから動く"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-replan-from-the-ridge-when-the-next-road-closes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-a-plan-and-adjust-it-in-use')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses"]),false);
 assert.equal(visible(["workshop-plan-for-two-ferry-days-with-action-dependent-chances"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(conditionalAndContinualPlansCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
