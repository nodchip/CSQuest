import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopProceduralForms} from '../src/workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopProceduralForms;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.koch.run([trials.koch.answer].flat()).plot.rows.map(r=>r[2]),["１","４","16"]);
 assert.deepEqual(trials.grammar.run([trials.grammar.answer].flat()).plot.rows.map(r=>r[2]),["F → F[+F]F[−F]","次のFの向きを変える","別の枝を同じ幹からやり直せる"]);
 assert.deepEqual(trials.build.run([trials.build.answer].flat()).plot.rows.map(r=>r[2]),["括弧の外を幹、括弧の中を枝にする","各枝や幹からさらに線が出る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy"]),false);
 assert.equal(visible(["workshop-classify-points-by-signed-distance-and-combine-solid-shapes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopProceduralForms).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
