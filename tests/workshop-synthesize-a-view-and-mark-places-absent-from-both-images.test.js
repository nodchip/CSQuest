import test from 'node:test';
import assert from 'node:assert/strict';
import {reprojectExistingViews} from '../src/workshop-synthesize-a-view-and-mark-places-absent-from-both-images.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reprojectExistingViews;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.reprojection.run([trials.reprojection.answer].flat()).plot.rows.map(r=>r[3]),["5画素","5画素"]);
 assert.deepEqual(trials.holes.run([trials.holes.answer].flat()).plot.rows.map(r=>r[2]),["壁を観測済み","別の柱の陰"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-synthesize-a-view-and-mark-places-absent-from-both-images';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament"]),false);
 assert.equal(visible(["workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reprojectExistingViews).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
