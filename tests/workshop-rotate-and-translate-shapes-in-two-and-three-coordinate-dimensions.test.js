import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopAffineRender} from '../src/workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopAffineRender;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.plane.run([trials.plane.answer].flat()).plot.rows.map(r=>r[2]),["(3,4) を足す"]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[2]),["(1,0,4) を足す"]);
 assert.deepEqual(trials.extend.run([trials.extend.answer].flat()).plot.rows.map(r=>r[2]),["3×3 で回転や移動をまとめられる","4×4 で軸周りの回転や移動","平行移動は方向に影響しない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers"]),false);
 assert.equal(visible(["workshop-build-two-dimensional-shapes-from-points-and-curve-controls"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopAffineRender).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
