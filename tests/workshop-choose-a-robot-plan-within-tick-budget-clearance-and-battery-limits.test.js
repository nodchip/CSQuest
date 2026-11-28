import test from 'node:test';
import assert from 'node:assert/strict';
import {cartPlatformBudget} from '../src/workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cartPlatformBudget;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["28cm","各４cm。両方で８cm","一方は34cm、もう一方は40cm"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["測定と合わせて24ms","測定と合わせて14ms","使う量、通信の遅れ、予備が足りない時の停止を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation"]),false);
 assert.equal(visible(["workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(cartPlatformBudget).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
