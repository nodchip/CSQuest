import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBenchmarksFromGuildOrdersTrials} from '../src/workshop-benchmarks-from-guild-orders.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBenchmarksFromGuildOrdersTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0,1]);
 assert.deepEqual(trials.totals.run([trials.totals.answer].flat()).plot.rows.map(r=>r[3]),["15拍","55拍"]);
 assert.deepEqual(trials.totals.run([trials.totals.answer].flat()).plot.rows.map(r=>r[4]),["38拍","22拍"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[0]),["順番に調べる","半分ずつ絞る","探索結果の照合"]);
 assert.deepEqual(trials.interpretation.run([trials.interpretation.answer].flat()).plot.rows.map(r=>r[0]),["整列した棚を探す","計算の開始から終了まで測る","両方の見つけた位置の合計を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-benchmarks-from-guild-orders';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-which-copy-should-we-read"]),false);
 assert.equal(visible(["workshop-measures-that-answer-the-question"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopBenchmarksFromGuildOrdersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-benchmarks-from-guild-orders";
 const trials=[[[["run"],"甲 15拍"],[["orders:large","run"],"乙 22拍"]],[[["run"],"同じ探し物ではない"],[["items:same","run"],"先に動く道具が一方に偏る"],[["order:alternate","run"],"両方を二回ずつ先に動かした"]],null,[[["run"],"この時計に入る仕事 探す"],[["span:all","run"],"棚を整える、探す、荷を運ぶ"]]];
 for(const [stage,comparisons] of trials.entries()){
  if(comparisons===null){assert.equal(replayWorkshopExperiment(id,stage,[]),null);continue;}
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
