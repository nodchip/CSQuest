import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {extendReservationApiWithCompatibility} from '../src/workshop-extend-a-reservation-api-without-changing-older-callers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=extendReservationApiWithCompatibility;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["希望時に通知を選べる","新しい形式でだけ申し込める","通知の選択と取り消しも確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["通知がなく、予約と確認はそのまま","希望した時だけ通知、外すと停止","旧記録がそのまま使え、設定がある時は復元できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-extend-a-reservation-api-without-changing-older-callers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compose-two-reservation-operations-with-a-clear-failure-outcome"]),false);
 assert.equal(visible(["workshop-write-an-operation-contract-and-check-data-and-time-invariants"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(extendReservationApiWithCompatibility).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-extend-a-reservation-api-without-changing-older-callers";
 const trials=[[[["run"],"欄がないため札を返す"],[["form:optional","run"],"今までと同じ印"],[["card:yes","run"],"便が変わった時 知らせる"],[["card:no","run"],"知らせは送らない"]],[[["run"],"読み直した後の希望 知らせは送らない"],[["card:yes","run"],"読み直した後の希望 知らせる"],[["change:undo","run"],"読み直した後の希望 知らせは送らない"]]];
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
