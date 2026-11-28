import test from 'node:test';
import assert from 'node:assert/strict';
import {safeHeuristicComparisonCases} from '../src/workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeHeuristicComparisonCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.grounding.run([trials.grounding.answer].flat()).plot.rows.map(r=>r[2]),["3。壁がある実際の移動はこれ以上","6。壁のない場所では通る道より高くなる","目標の方向を示す情報はない"]);
 assert.deepEqual(trials.orders.run([trials.orders.answer].flat()).plot.rows.map(r=>r[3]),[3,4,8,5]);
 assert.deepEqual(trials.guarantee.run([trials.guarantee.answer].flat()).plot.rows.map(r=>r[3]),["Aへの費用2とh(A)=1の合計よりh(S)が大きい","実際より低い","実際と同じ","実際より高い"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-discover-the-jug-puzzle-by-generating-its-next-states"]),false);
 assert.equal(visible(["workshop-choose-which-unmarked-trail-to-examine-next"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(safeHeuristicComparisonCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
