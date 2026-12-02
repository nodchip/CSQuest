import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {leaseAndGuardedWrite} from '../src/workshop-check-that-a-borrowed-key-still-belongs-to-its-holder.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=leaseAndGuardedWrite;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.lease.run([trials.lease.answer].flat()).plot.rows.map(r=>r[2]),["西の記録10が有効","西の記録10だけでは更新できない","東が新しい番号で更新できる"]);
 assert.deepEqual(trials.fence.run([trials.fence.answer].flat()).plot.rows.map(r=>r[2]),["11","11"]);
 assert.deepEqual(trials.service.run([trials.service.answer].flat()).plot.rows.map(r=>r[1]),["現在の番号を読める","現在の番号が不明","新しい貸出がないと保証できない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-that-a-borrowed-key-still-belongs-to-its-holder';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-who-may-read-and-who-must-wait-to-write"]),false);
 assert.equal(visible(["workshop-choose-how-to-reserve-or-check-a-ledger-update"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(leaseAndGuardedWrite).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-that-a-borrowed-key-still-belongs-to-its-holder";
 const trials=[[[["tick","inspect","run"],"十番は期限が切れ、鍵は空いている"],[["loan","inspect","run"],"東の十一番がいま有効"]],[[["old","run"],"十番は今の貸し出しと違う"],[["new","run"],"十一番の書き込みを受け付けた"]],[[["cut","new","run"],"今の番号が分からないので保留"],[["restore","new","run"],"貸し出しを照合し、十一番の書き込みを受け付けた"]]];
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
