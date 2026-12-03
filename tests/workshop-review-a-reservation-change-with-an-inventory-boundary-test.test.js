import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewInventoryBoundaryInAChange} from '../src/workshop-review-a-reservation-change-with-an-inventory-boundary-test.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewInventoryBoundaryInAChange;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["承認、残り2","承認、残り0","承認、残り−2"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["承認して、残り２枚と０枚","断り、残り３枚","問題の条件と直した意図を確認し、結果を共有"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-a-reservation-change-with-an-inventory-boundary-test';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-resolve-a-route-design-conflict-without-attacking-colleagues"]),false);
 assert.equal(visible(["workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewInventoryBoundaryInAChange).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-review-a-reservation-change-with-an-inventory-boundary-test";
 const trials=[[[["run"],"受け付け、残り2枚"],[["count:three","run"],"受け付け、残り0枚"],[["count:five","run"],"受け付け、残り-2枚"]],[[["run"],"受け付け、残り2枚"],[["count:three","run"],"受け付け、残り0枚"],[["count:five","run"],"断り、残り3枚"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
