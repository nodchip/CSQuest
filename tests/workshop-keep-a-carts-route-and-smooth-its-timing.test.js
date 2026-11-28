import test from 'node:test';
import assert from 'node:assert/strict';
import {CartTrajectoryTiming} from '../src/workshop-keep-a-carts-route-and-smooth-its-timing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CartTrajectoryTiming;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.path.run([trials.path.answer].flat()).plot.rows.map(r=>r[2]),["棚に重なる","全区間で必要な間隔がある"]);
 assert.deepEqual(trials.timing.run([trials.timing.answer].flat()).plot.rows.map(r=>r[2]),["6÷T²","同じ式","同じ式"]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[2]),["2","1"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-carts-route-and-smooth-its-timing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-between-reflex-shortest-route-and-expected-travel-cost"]),false);
 assert.equal(visible(["workshop-place-a-two-joint-arm-and-hold-a-fragile-jar"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CartTrajectoryTiming).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
