import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLearningTheoryBound} from '../src/workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLearningTheoryBound;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.capacity.run([trials.capacity.answer].flat()).plot.rows.map(r=>r[2]),["表せない","両端を含める区間は中央も含む"]);
 assert.deepEqual(trials.bound.run([trials.bound.answer].flat()).plot.rows.map(r=>r[2]),["16×0.9²⁰。１を超える","16×0.9¹⁰⁰。約0.000425"]);
 assert.deepEqual(trials.trade.run([trials.trade.answer].flat()).plot.rows.map(r=>r[2]),["新しい用途に近いデータでも試す","候補の範囲、最初に決めた評価","使う構造、手順と試験での性能"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points"]),false);
 assert.equal(visible(["workshop-combine-specialists-with-a-gate-and-check-its-routing"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLearningTheoryBound).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
