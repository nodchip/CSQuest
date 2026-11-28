import test from 'node:test';
import assert from 'node:assert/strict';
import {SurveyorsJointCrossing} from '../src/workshop-share-which-branch-was-seen-before-two-robots-cross.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=SurveyorsJointCrossing;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["3","4","1"]);
 assert.deepEqual(trials.conflict.run([trials.conflict.answer].flat()).plot.rows.map(r=>r[2]),["東 R から中央 C","東 R から中央 C","東 R から中央 C"]);
 assert.deepEqual(trials.sync.run([trials.sync.answer].flat()).plot.rows.map(r=>r[2]),["予約番号 4 まで確認済み","違う番号なら停止して確認を待つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-which-branch-was-seen-before-two-robots-cross';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-adjust-a-joint-for-inertia-and-speed"]),false);
 assert.equal(visible(["workshop-center-a-lantern-with-new-images-after-each-move"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(SurveyorsJointCrossing).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
