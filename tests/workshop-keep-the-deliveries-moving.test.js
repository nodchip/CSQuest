import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTheDeliveriesMovingTrials} from '../src/workshop-keep-the-deliveries-moving.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTheDeliveriesMovingTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1,2]);
 assert.deepEqual(trials.overlap.run([trials.overlap.answer].flat()).plot.rows.map(r=>r[2]),["15刻","11刻"]);
 assert.deepEqual(trials.backpressure.run([trials.backpressure.answer].flat()).plot.rows.map(r=>r[2]),["4バイト","8バイト","0バイト"]);
 assert.deepEqual(trials.registers.run([trials.registers.answer].flat()).plot.rows.map(r=>r[0]),["制御レジスター","状態レジスター","データを受け取るレジスター"]);
 assert.deepEqual(trials.dma.run([trials.dma.answer].flat()).plot.rows.map(r=>r[1]),["4刻","64刻"]);
 assert.deepEqual(trials.policy.run([trials.policy.answer].flat()).plot.rows.map(r=>r[0]),["転送の前","転送中","転送の後"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-deliveries-moving';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guide-the-workshop-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-finish-the-table-with-fewer-page-loads"]),false);
 assert.equal(visible(["workshop-copy-a-page-only-when-it-changes"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopKeepTheDeliveriesMovingTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-deliveries-moving";
 const trials=[[[["run"],"終わった時刻 15刻"],[["mode:double","run"],"終わった時刻 11刻"]],[[["send","send","run"],"受け取って仕上げを待つ荷 赤、青"],[["finish","finish","send","finish","run"],"仕上がった荷 赤、青、緑"]],[[["peek","run"],"返事 まだ荷が届いていない"],[["start","work","peek","read","run"],"返事 赤い荷を受け取った"]],[[["run"],"係が使った時間 4刻"],[["method:porter","run"],"係が使った時間 7刻"],[["load:64","run"],"係が使った時間 7刻"],[["method:hand","run"],"係が使った時間 64刻"]],[[["reserve","start","open","run"],"直前の返事 まだ運んでいるので開けられない"],[["finish","open","run"],"直前の返事 荷を開いて引き渡した"]]];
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
