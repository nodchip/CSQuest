import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopJointDynamics} from '../src/workshop-adjust-a-joint-for-inertia-and-speed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopJointDynamics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.force.run([trials.force.answer].flat()).plot.rows.map(r=>r[2]),["4","4"]);
 assert.deepEqual(trials.response.run([trials.response.answer].flat()).plot.rows.map(r=>r[3]),["τ＝2e−v","同じ式","同じ式"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["実測した角度と速さを比べる","目標の速さや軌道を見直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-adjust-a-joint-for-inertia-and-speed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-place-a-two-joint-arm-and-hold-a-fragile-jar"]),false);
 assert.equal(visible(["workshop-keep-a-carts-route-and-smooth-its-timing"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopJointDynamics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
