import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {alternativesToGlobalBarrier} from '../src/workshop-start-the-next-job-with-its-own-results-and-order.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=alternativesToGlobalBarrier;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.needed.run([trials.needed.answer].flat()).plot.rows.map(r=>r[2]),["配る活動","配る活動","別の活動"]);
 assert.deepEqual(trials.count.run([trials.count.answer].flat()).plot.rows.map(r=>r[2]),["入れる","すでに数えた","入れる"]);
 assert.deepEqual(trials.clock.run([trials.clock.answer].flat()).plot.rows.map(r=>r[1]),["3","4","大きい方4に1を足して5"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-start-the-next-job-with-its-own-results-and-order';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-reserve-or-check-a-ledger-update"]),false);
 assert.equal(visible(["workshop-check-that-a-borrowed-key-still-belongs-to-its-holder"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(alternativesToGlobalBarrier).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-start-the-next-job-with-its-own-results-and-order";
 const trials=[[[["north","dispatch","run"],"北の札だけでは配れない"],[["south","dispatch","run"],"丘の札を待たず、二枚を持って出発した"]],[[["north","north","run"],"二通届いたが、別々の札は一枚"],[["south","run"],"北と南の二枚がそろった"]],[[["west","local","run"],"西の伝言は3、東のひと仕事は4"],[["receive","run"],"東は伝言を受け取り、次は5"]]];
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
