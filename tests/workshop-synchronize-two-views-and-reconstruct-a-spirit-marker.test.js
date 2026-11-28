import test from 'node:test';
import assert from 'node:assert/strict';
import {alignmentOfMotionCapture} from '../src/workshop-synchronize-two-views-and-reconstruct-a-spirit-marker.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=alignmentOfMotionCapture;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.cameras.run([trials.cameras.answer].flat()).plot.rows.map(r=>r[2]),["0.05・1.00","0.10・1.20","遮られた"]);
 assert.deepEqual(trials.setup.run([trials.setup.answer].flat()).plot.rows.map(r=>r[2]),["動く点の時刻がそろわない","距離の読み取りが一致しない","近くに重なった別の印"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-synchronize-two-views-and-reconstruct-a-spirit-marker';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump"]),false);
 assert.equal(visible(["workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(alignmentOfMotionCapture).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
