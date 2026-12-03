import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {intermediateWorkNearBench} from '../src/workshop-leave-intermediate-work-near-the-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=intermediateWorkNearBench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.addresses.run([trials.addresses.answer].flat()).plot.rows.map(r=>r[1]),["二つの演算器から同じ記憶が見える","CPUの記憶と装置の記憶が別","手元で指定する番地が同じでも、実際の置き場は別の場合がある"]);
 assert.deepEqual(trials.stay.run([trials.stay.answer].flat()).plot.rows.map(r=>r[3]),["384 KiB","128 KiB","最初21、最後50"]);
 assert.deepEqual(trials.near.run([trials.near.answer].flat()).plot.rows.map(r=>r[3]),["420 ns","540 ns","780 ns"]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[2]),["一回の遅延とばらつき","時間から求める帯域","送受信量、同期、終了時間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-leave-intermediate-work-near-the-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-wide-and-narrow-number-slips"]),false);
 assert.equal(visible(["workshop-follow-the-orders-to-each-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(intermediateWorkNearBench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-leave-intermediate-work-near-the-bench";
 const trials=[[[["run"],"隣の台が読んだ数 14"],[["type:copy","run"],"隣の台が読んだ数 7"],[["transfer:done","run"],"隣の台が読んだ数 14"],[["type:named","transfer:none","run"],"読んだ場所 同じ名札で開いた遠い棚"]],[[["run"],"運んだ量 384目盛り"],[["keep:last","run"],"最後の札 21、50"]],[[["run"],"待った刻の合計 420"],[["shelf:mixed","run"],"待った刻の合計 540"],[["shelf:remote","run"],"待った刻の合計 780"]],[[["run"],"すべて届けた刻 9"],[["load:8","run"],"すべて届けた刻 23"],[["place:far","run"],"すべて届けた刻 37"],[["load:1","run"],"すべて届けた刻 16"]]];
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
