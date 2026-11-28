import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedEyeProjection} from '../src/workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pairedEyeProjection;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.capture.run([trials.capture.answer].flat()).plot.rows.map(r=>r[2]),["左−0.03 m、右+0.03 m","同じ二つのカメラ","左画像と右画像を別に作る"]);
 assert.deepEqual(trials.display.run([trials.display.answer].flat()).plot.rows.map(r=>r[2]),["右の表示面または光学系","右用の偏光、または右のコマだけ通す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-two-exhibits-and-work-out-what-affects-presence"]),false);
 assert.equal(visible(["workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(pairedEyeProjection).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
