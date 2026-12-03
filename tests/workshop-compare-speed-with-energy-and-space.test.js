import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {speedWithEnergySpace} from '../src/workshop-compare-speed-with-energy-and-space.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=speedWithEnergySpace;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.speed.run([trials.speed.answer].flat()).plot.rows.map(r=>r[3]),["一定時間に終えた数","この測定で中央にあった待ち時間","95%がおおむね収まる待ち時間"]);
 assert.deepEqual(trials.energy.run([trials.energy.answer].flat()).plot.rows.map(r=>r[3]),["18 mJ","12.5 mJ","同じ仕事一件の費用を比較"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[2]),["30 ms","64 MiB","同じ1000件で8 MiB","400件/秒"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["処理率と応答の分布","平均・最大の電力、経過時間、記憶と転送の量","ばらつきと測定の限界"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-speed-with-energy-and-space';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-the-control-and-data-path"]),false);
 assert.equal(visible(["workshop-count-the-clocks-that-each-order-needs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(speedWithEnergySpace).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-speed-with-energy-and-space";
 const trials=[[[["run"],"一刻あたりに届けた数 500"],[["amount:half","run"],"届けた数 500"],[["bench:second","run"],"百通のうち九十五通が届くまで 30目盛り"],[["amount:full","run"],"一刻あたりに届けた数 400"]],[[["run"],"使った力の合計 18目盛り"],[["pause:wait","run"],"使った力の合計 27目盛り"],[["bench:second","run"],"使った力の合計 17.5目盛り"],[["pause:work","run"],"使った力の合計 12.5目盛り"]],[[["run"],"知らせが間に合わない、置き場が足りない"],[["bench:second","run"],"足りない条件 三つとも守れた"]],[[["run"],"時計に入れた長さ 2刻"],[["where:whole","run"],"時計に入れた長さ 2.25刻"],[["bench:second","run"],"時計に入れた長さ 2.75刻"],[["where:only","run"],"時計に入れた長さ 2.5刻"]]];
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
