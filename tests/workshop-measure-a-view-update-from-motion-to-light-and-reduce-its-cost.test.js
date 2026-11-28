import test from 'node:test';
import assert from 'node:assert/strict';
import {motionToPhotonBudget} from '../src/workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=motionToPhotonBudget;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.budget.run([trials.budget.answer].flat()).plot.rows.map(r=>r[2]),["順に起こる例","順に起こる例","順に起こる例","順に起こる例"]);
 assert.deepEqual(trials.reduce.run([trials.reduce.answer].flat()).plot.rows.map(r=>r[2]),["輪郭の違いは奥では小さい","近い展示品はそのまま","切り替えが目立たないか測る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights"]),false);
 assert.equal(visible(["workshop-choose-which-sensors-track-a-head-body-and-hand"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(motionToPhotonBudget).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
