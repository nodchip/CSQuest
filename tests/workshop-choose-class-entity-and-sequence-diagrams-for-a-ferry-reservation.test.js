import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {designModelsForFerryReservations} from '../src/workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designModelsForFerryReservations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["便と予約、各予約が属する便の数","予約の便IDが既存の便を参照","画面→受付→倉庫。結果が受付→画面へ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["便1と予約0..*の関連","予約から便の数は1","予約に取消の操作を持たせるという候補"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-extend-a-reservation-api-without-changing-older-callers"]),false);
 assert.equal(visible(["workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designModelsForFerryReservations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation";
 const trials=[[[["run"],"申込札には取り消し"],[["figure:records","run"],"同じ番号の便が便の帳面にある"],[["figure:flow","run"],"帳面の係 → 窓口 → 旅人"]],[[["run"],"藍の札で朝と夕方の何便を押さえたか 2便"],[["booking:none","run"],"藍の札で朝と夕方の何便を押さえたか 0便"],[["booking:single","run"],"正式な申込として引き継げる"]]];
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
