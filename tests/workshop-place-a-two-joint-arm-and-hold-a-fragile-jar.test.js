import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopArmAndGrip} from '../src/workshop-place-a-two-joint-arm-and-hold-a-fragile-jar.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopArmAndGrip;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.forward.run([trials.forward.answer].flat()).plot.rows.map(r=>r[2]),["(1,1)","(1,1)","(2,0)"]);
 assert.deepEqual(trials.inverse.run([trials.inverse.answer].flat()).plot.rows.map(r=>r[2]),["(0°,90°)、(90°,−90°)","届く候補がない"]);
 assert.deepEqual(trials.grip.run([trials.grip.answer].flat()).plot.rows.map(r=>r[2]),["耐える","耐える","壺に許される１本あたり 7 を超える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-place-a-two-joint-arm-and-hold-a-fragile-jar';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-update-a-map-and-position-together-when-landmarks-are-uncertain"]),false);
 assert.equal(visible(["workshop-choose-between-reflex-shortest-route-and-expected-travel-cost"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopArmAndGrip).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
