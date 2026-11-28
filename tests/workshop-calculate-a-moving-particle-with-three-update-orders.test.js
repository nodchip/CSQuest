import test from 'node:test';
import assert from 'node:assert/strict';
import {gravityIntegratorSteps} from '../src/workshop-calculate-a-moving-particle-with-three-update-orders.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gravityIntegratorSteps;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.euler.run([trials.euler.answer].flat()).plot.rows.map(r=>r[2]),["−4 m/s²"]);
 assert.deepEqual(trials.midpoint.run([trials.midpoint.answer].flat()).plot.rows.map(r=>r[2]),["始点と終点の間","次の時刻"]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[2]),["小さい刻みと大きい刻み","運動エネルギーとばねのエネルギーの和"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-calculate-a-moving-particle-with-three-update-orders';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions"]),false);
 assert.equal(visible(["workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(gravityIntegratorSteps).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
