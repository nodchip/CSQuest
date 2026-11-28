import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopSparseVolumes} from '../src/workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopSparseVolumes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.what.run([trials.what.answer].flat()).plot.rows.map(r=>r[2]),["表面を結ぶ線や、測らなかった所の値はない","区画内の細部は残らない","標本の間をどう補うかが必要"]);
 assert.deepEqual(trials.split.run([trials.split.answer].flat()).plot.rows.map(r=>r[2]),["(0,0,0)、(1,0,0)、(0,1,0)","(3,3,3)","何も記録していない"]);
 assert.deepEqual(trials.sparse.run([trials.sparse.answer].flat()).plot.rows.map(r=>r[2]),["区画の位置は並びで分かる","箱の場所や木のつながり、既定の背景値"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border"]),false);
 assert.equal(visible(["workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopSparseVolumes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
