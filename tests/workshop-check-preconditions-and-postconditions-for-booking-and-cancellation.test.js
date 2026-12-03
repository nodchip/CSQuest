import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {formalReservationPreAndPostconditions} from '../src/workshop-check-preconditions-and-postconditions-for-booking-and-cancellation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=formalReservationPreAndPostconditions;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["残りを１減らし、予約を１増やす","残りを１増やし、予約を１減らす","合計は２"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["予約できる。取消は前提を満たさない","取消できる。予約は前提を満たさない","二つの数が範囲内で合計２"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-preconditions-and-postconditions-for-booking-and-cancellation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-formal')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent"]),false);
 assert.equal(visible(["workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(formalReservationPreAndPostconditions).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-preconditions-and-postconditions-for-booking-and-cancellation";
 const trials=[[[["run"],"空席と受け付けの内訳 1席と1席"],[["action:cancel","run"],"窓口の返事 札を返した"],[["state:full","run"],"空席と受け付けの内訳 1席と1席"],[["action:book","run"],"窓口の返事 札を返した"]],[[["run"],"空席と受け付けの内訳 0席と2席"],[["action:cancel","run"],"空席と受け付けの内訳 2席と0席"]]];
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
