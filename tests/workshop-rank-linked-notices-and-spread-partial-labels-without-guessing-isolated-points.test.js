import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopRankAndLabels} from '../src/workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopRankAndLabels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.rank.run([trials.rank.answer].flat()).plot.rows.map(r=>r[2]),["1/3","1/3","1/3"]);
 assert.deepEqual(trials.spread.run([trials.spread.answer].flat()).plot.rows.map(r=>r[2]),["2","1","0"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["位置の重み","隣で似た印になるという仮定"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class"]),false);
 assert.equal(visible(["workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopRankAndLabels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
