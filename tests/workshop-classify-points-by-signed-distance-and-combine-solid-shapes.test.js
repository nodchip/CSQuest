import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopSignedConstructive} from '../src/workshop-classify-points-by-signed-distance-and-combine-solid-shapes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopSignedConstructive;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.distance.run([trials.distance.answer].flat()).plot.rows.map(r=>r[2]),["内側","表面","外側"]);
 assert.deepEqual(trials.sets.run([trials.sets.answer].flat()).plot.rows.map(r=>r[2]),["はい","いいえ","はい"]);
 assert.deepEqual(trials.combine.run([trials.combine.answer].flat()).plot.rows.map(r=>r[2]),["少なくとも片方が負","両方が負","Aは内でBは外"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-classify-points-by-signed-distance-and-combine-solid-shapes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation"]),false);
 assert.equal(visible(["workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopSignedConstructive).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
