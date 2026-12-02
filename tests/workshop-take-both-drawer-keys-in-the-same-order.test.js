import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {orderedDrawerLocks} from '../src/workshop-take-both-drawer-keys-in-the-same-order.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=orderedDrawerLocks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.cycle.run([trials.cycle.answer].flat()).plot.rows.map(r=>r[2]),["青","赤"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["赤を新たに取りに行かない","赤を待つ相手がいる"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[1]),["決めた順を全員が守るなら輪にならない","終わるまで他の人が待つ場合がある","別の決まりが必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-take-both-drawer-keys-in-the-same-order';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-where-two-blocking-messengers-stop"]),false);
 assert.equal(visible(["workshop-estimate-how-many-letters-a-small-counter-can-keep"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(orderedDrawerLocks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-take-both-drawer-keys-in-the-same-order";
 const trials=[[[["a","b","a","run"],"甲は青の鍵を待つ"],[["b","run"],"二人が互いの鍵を待っている"]],[[["align","a","b","run"],"乙は赤の鍵を待つ"],[["a","a","b","b","b","run"],"二人とも仕事を終えた"]],[[["align","a","b","a","a","run"],"先に終えたのは甲"],[["align","b","a","b","b","run"],"先に終えたのは乙"]]];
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
