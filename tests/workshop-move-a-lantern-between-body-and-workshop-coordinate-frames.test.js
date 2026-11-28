import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopCoordinateFrames} from '../src/workshop-move-a-lantern-between-body-and-workshop-coordinate-frames.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopCoordinateFrames;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.planar.run([trials.planar.answer].flat()).plot.rows.map(r=>r[2]),["(1, 0)"]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[2]),["(1, 2, 3)"]);
 assert.deepEqual(trials.inverse.run([trials.inverse.answer].flat()).plot.rows.map(r=>r[2]),["z 軸回りに反時計回り 90°"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-a-lantern-between-body-and-workshop-coordinate-frames';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-wire-sensors-motors-and-rules-into-a-courier"]),false);
 assert.equal(visible(["workshop-choose-a-world-map-and-plan-for-the-whole-body"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopCoordinateFrames).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
