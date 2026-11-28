import test from 'node:test';
import assert from 'node:assert/strict';
import {glassRayBranches} from '../src/workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=glassRayBranches;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.phong.run([trials.phong.answer].flat()).plot.rows.map(r=>r[2]),["鏡面反射項の角度係数"]);
 assert.deepEqual(trials.surface.run([trials.surface.answer].flat()).plot.rows.map(r=>r[2]),["光源と視線を固定","磨いた面と同じ光源、同じ視線"]);
 assert.deepEqual(trials.rays.run([trials.rays.answer].flat()).plot.rows.map(r=>r[2]),["0.75"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow"]),false);
 assert.equal(visible(["workshop-skip-only-objects-hidden-by-every-depth-in-a-tile"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(glassRayBranches).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
