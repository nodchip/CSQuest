import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGiveEachWorkroomThePowerItNeedsTrials} from '../src/workshop-give-each-workroom-the-power-it-needs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGiveEachWorkroomThePowerItNeedsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,0]);
 assert.deepEqual(trials.kernels.run([trials.kernels.answer].flat()).plot.rows.map(r=>r[1]),["動かない","動く"]);
 assert.deepEqual(trials.capacity.run([trials.capacity.answer].flat()).plot.rows.map(r=>r[2]),["4","1","2","2"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[0]),["作業室ごとに番地表を分け、使える装置を割り当てる","仕事ごとの名前空間","CPUや記憶などの配分"]);
 assert.deepEqual(trials.selection.run([trials.selection.answer].flat()).plot.rows.map(r=>r[0]),["別のOSが必要","同じOSで小さな仕事を別々に扱う","仕事を取り合っても、必要な数を終えたい"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-each-workroom-the-power-it-needs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-spare-ledger-encrypted"]),false);
 assert.equal(visible(["workshop-restore-the-archive-from-a-checked-copy"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGiveEachWorkroomThePowerItNeedsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-give-each-workroom-the-power-it-needs";
 const trials=[[[["run"],"月の道具 止まった、星の道具 動いた"],[["layout:containersOld","run"],"月の道具 動いた、星の道具 止まった"],[["layout:machines","run"],"月の道具 動いた、星の道具 動いた"]],[[["run"],"月が仕上げた数 4"],[["load:busy","run"],"月が仕上げた数 1"],[["mode:capped","run"],"月が仕上げた数 2"],[["load:idle","run"],"使わなかった台 2"]],[[["run"],"月の台帳を開けるか 開けた、星が使える台 3"],[["record:closed","run"],"月の台帳を開けるか 開けない、星が使える台 3"],[["mode:capped","run"],"月の台帳を開けるか 開けない、星が使える台 2"]],[[["run"],"注文への返事 月の道具が動かない"],[["layout:machines","run"],"注文への返事 月の仕事が一件しか進まない"],[["mode:capped","run"],"注文への返事 両方が動き、月が二件進んだ"]]];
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
