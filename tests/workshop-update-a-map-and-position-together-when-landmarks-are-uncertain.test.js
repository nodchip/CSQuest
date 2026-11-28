import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopJointMap} from '../src/workshop-update-a-map-and-position-together-when-landmarks-are-uncertain.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopJointMap;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.known.run([trials.known.answer].flat()).plot.rows.map(r=>r[2]),["棚のあるマス","機体の位置","機体の位置と目印の地図"]);
 assert.deepEqual(trials.joint.run([trials.joint.answer].flat()).plot.rows.map(r=>r[3]),["右に機体、右に印 3/4","左に機体、左に印 1/4"]);
 assert.deepEqual(trials.update.run([trials.update.answer].flat()).plot.rows.map(r=>r[3]),["3/16","3/16"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-update-a-map-and-position-together-when-landmarks-are-uncertain';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-a-lantern-between-body-and-workshop-coordinate-frames"]),false);
 assert.equal(visible(["workshop-tell-measurement-noise-from-a-slip-before-moving"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopJointMap).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
