import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reservationOperationContractAndInvariants} from '../src/workshop-write-an-operation-contract-and-check-data-and-time-invariants.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reservationOperationContractAndInvariants;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["便と申込みの識別子があり、希望は正の整数","受け付けた印を返し、残席がその人数分だけ減る","理由が分かり、残席と既存の受付は変わらない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["空きがない、同じ受領が届く","9時ちょうどは可、17時ちょうどは不可","入出力と不変条件は変更せず再試験"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-write-an-operation-contract-and-check-data-and-time-invariants';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-an-api-for-consistency-composition-and-extending-it"]),false);
 assert.equal(visible(["workshop-compose-two-reservation-operations-with-a-clear-failure-outcome"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reservationOperationContractAndInvariants).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-write-an-operation-contract-and-check-data-and-time-invariants";
 const trials=[[[["run"],"残った席 1席"],[["request:zero","run"],"人数を1以上"],[["request:three","run"],"希望の席数が空いていない"],[["request:replay","run"],"預ける申込札 前と同じ"]],[[["run"],"今は新しい札を受け付けられない"],[["hour:start","run"],"新しい受け付けの印"],[["hour:end","run"],"今は新しい札を受け付けられない"],[["request:replay","run"],"最初と同じ受け付けの印"]]];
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
