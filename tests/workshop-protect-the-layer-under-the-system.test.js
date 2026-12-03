import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopProtectTheLayerUnderTheSystemTrials} from '../src/workshop-protect-the-layer-under-the-system.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopProtectTheLayerUnderTheSystemTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.firmware.run([trials.firmware.answer].flat()).plot.rows.map(r=>r[2]),["模型の検査を通った","問題が残った","模型の検査を通った"]);
 assert.deepEqual(trials.guests.run([trials.guests.answer].flat()).plot.rows.map(r=>r[0]),["仮想CPUとホスト","CPUで参照する記憶","装置からの記憶への直接の操作"]);
 assert.deepEqual(trials.devices.run([trials.devices.answer].flat()).plot.rows.map(r=>r[2]),["通ってしまう","拒否","通ってしまう","拒否"]);
 assert.deepEqual(trials.devices.run([trials.devices.answer].flat()).plot.rows.map(r=>r[3]),["使えてしまう","使えてしまう","拒否","拒否"]);
 assert.deepEqual(trials.costs.run([trials.costs.answer].flat()).plot.rows.map(r=>r[3]),["1008","1080"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-protect-the-layer-under-the-system';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='tools-under-one-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-an-old-tool-working-in-a-new-shop"]),false);
 assert.equal(visible(["workshop-before-the-gate-starts-working"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopProtectTheLayerUnderTheSystemTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-protect-the-layer-under-the-system";
 const trials=[[[["install","boot","inspect","run"],"起きた道具の返事 試しの仕事ができた"],[["case:base","install","boot","inspect","run"],"起きた道具の返事 問題が残った"],[["recover","install","boot","inspect","run"],"起きた道具の返事 試しの仕事ができた"]],[[["run"],"頼む先 工房を貸す係"],[["need:books","run"],"頼む先 使ってよい記録を決める係"],[["need:tools","run"],"頼む先 道具が届く棚を決める係"]],[[["run"],"他の係の頼み 通った、道具の範囲外 通った"],[["gate:checked","run"],"他の係の頼み 止めた、道具の範囲外 通った"],[["gate:open","map:limited","run"],"他の係の頼み 通った、道具の範囲外 止めた"],[["gate:checked","run"],"他の係の頼み 止めた、道具の範囲外 止めた"]],[[["run"],"全部にかかる時間 1008刻"],[["work:many","run"],"全部にかかる時間 1080刻"]]];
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
