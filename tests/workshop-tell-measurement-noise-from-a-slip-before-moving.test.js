import test from 'node:test';
import assert from 'node:assert/strict';
import {CourierUncertainSensors} from '../src/workshop-tell-measurement-noise-from-a-slip-before-moving.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CourierUncertainSensors;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.sensor.run([trials.sensor.answer].flat()).plot.rows.map(r=>r[2]),["12、13、14"]);
 assert.deepEqual(trials.slip.run([trials.slip.answer].flat()).plot.rows.map(r=>r[2]),["固定した柱や目印","車輪とは独立の距離や画像を見る"]);
 assert.deepEqual(trials.two.run([trials.two.answer].flat()).plot.rows.map(r=>r[2]),["事前は 1/2","棚の有無が同じなら、二観測は独立","棚の有無の両方で同じ重み"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-tell-measurement-noise-from-a-slip-before-moving';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-world-map-and-plan-for-the-whole-body"]),false);
 assert.equal(visible(["workshop-move-a-lantern-between-body-and-workshop-coordinate-frames"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CourierUncertainSensors).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
