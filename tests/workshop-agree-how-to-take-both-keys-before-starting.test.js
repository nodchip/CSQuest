import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {multipleSafeLockAcquisition} from '../src/workshop-agree-how-to-take-both-keys-before-starting.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=multipleSafeLockAcquisition;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["A→B","B→A"]);
 assert.deepEqual(trials.managed.run([trials.managed.answer].flat()).plot.rows.map(r=>r[1]),["必要な組が空くまで待つ","足りなければ取れた鍵を返す"]);
 assert.deepEqual(trials.retry.run([trials.retry.answer].flat()).plot.rows.map(r=>r[1]),["同じ衝突が続く場合がある","同時の再試行を減らせる場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-agree-how-to-take-both-keys-before-starting';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-independent-shelves-separate-keys"]),false);
 assert.equal(visible(["workshop-return-the-key-before-asking-for-outside-help"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(multipleSafeLockAcquisition).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-agree-how-to-take-both-keys-before-starting";
 const trials=[[[["reverse","first","second","run"],"二人が相手の鍵を待った"],[["ordered","first","second","run"],"甲は二つそろい、乙は最初の鍵を待つ"]],[[["split","attempt","run"],"片方しか取れず、二人とも鍵を返した"],[["together","attempt","run"],"二つをそろえた甲だけが始めた"]],[[["same","attempt","attempt","run"],"同じ取り直しが2回続き、仕事は進まない"],[["stagger","attempt","run"],"甲はそろった。乙は次の機会を待つ"]]];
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
