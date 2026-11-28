import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopCubeTessellation} from '../src/workshop-tessellate-six-faces-and-orient-the-triangles-outwards.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopCubeTessellation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.faces.run([trials.faces.answer].flat()).plot.rows.map(r=>r[2]),["対角線ACでABCとACD"]);
 assert.deepEqual(trials.stitch.run([trials.stitch.answer].flat()).plot.rows.map(r=>r[1]),["8","12","１本ずつ、計６","各２枚、計12"]);
 assert.deepEqual(trials.normal.run([trials.normal.answer].flat()).plot.rows.map(r=>r[2]),["外積が +z","外積が −z"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-tessellate-six-faces-and-orient-the-triangles-outwards';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit"]),false);
 assert.equal(visible(["workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopCubeTessellation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
