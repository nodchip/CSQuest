import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopSegmentGeometry} from '../src/workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopSegmentGeometry;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.cross.run([trials.cross.answer].flat()).plot.rows.map(r=>r[2]),["(4,0)","(2,3)","(5,3)"]);
 assert.deepEqual(trials.closest.run([trials.closest.answer].flat()).plot.rows.map(r=>r[2]),["0から4","0から4"]);
 assert.deepEqual(trials.parallel.run([trials.parallel.answer].flat()).plot.rows.map(r=>r[2]),["両方 y=0"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-modeling')?.available.includes(id)??false;
 assert.equal(visible(["workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance"]),false);
 assert.equal(visible(["workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopSegmentGeometry).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
