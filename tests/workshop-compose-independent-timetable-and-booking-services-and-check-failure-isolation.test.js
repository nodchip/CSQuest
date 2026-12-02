import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {timetableBookingMicroservices} from '../src/workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=timetableBookingMicroservices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["時刻と予約の依頼をそれぞれの決まった場所へ渡す","予約を待たず、確かめた時刻だけを返す","自分の空席を扱い、停止時は受け付けられないと伝える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["時刻も空席も、返事の番号は200","時刻は200で09:10、予約は503","別々のチームが部品を渡す場合にも、見出し・状態・操作・外見を一つの画面で確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush"]),false);
 assert.equal(visible(["workshop-trace-data-residency-access-and-deletion-through-web-service-copies"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(timetableBookingMicroservices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation";
 const trials=[[[["halt","ask","run"],"時刻の返事 予約の係を待って止まった"],[["independent","ask","run"],"時刻の返事 船は09:10"],[["gate","ask","run"],"時刻の返事 入口が閉じて届かない"]],[[["read","run"],"旅人への時刻案内 船は09:10"],[["book","run"],"予約の控え なし"],[["resume","book","run"],"予約の控え 1件"]]];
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
