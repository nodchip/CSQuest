import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyGestureCommand} from '../src/workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bodyGestureCommand;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.recognize.run([trials.recognize.answer].flat()).plot.rows.map(r=>r[2]),["0.92","0.90","0.91","0.93","0.94","0.45（使わない）"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["信号を正しく出せた回数","取りこぼし","誤って動いた回数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-an-error-and-its-recovery-visible-without-relying-on-color"]),false);
 assert.equal(visible(["workshop-compare-the-same-swipe-on-two-handheld-platforms"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(bodyGestureCommand).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
