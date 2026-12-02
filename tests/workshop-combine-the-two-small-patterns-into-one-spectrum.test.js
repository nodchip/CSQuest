import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fastFourierTransformLayers} from '../src/workshop-combine-the-two-small-patterns-into-one-spectrum.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fastFourierTransformLayers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.split.run([trials.split.answer].flat()).plot.rows.map(r=>r[1]),["1、1、1、1","0、0、0、0","各組を同じように小さく分けられる"]);
 assert.deepEqual(trials.join.run([trials.join.answer].flat()).plot.rows.map(r=>r[1]),["4、0、0、0","0、0、0、0","4、0、0、0、4、0、0、0"]);
 assert.deepEqual(trials.work.run([trials.work.answer].flat()).plot.rows.map(r=>r[1]),["各出力で八つ全部を足し合わせる","小さい変換の結果を再利用し、三段階で合わせる","別の入力でも同じ出力になるか比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-the-two-small-patterns-into-one-spectrum';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-two-ways-the-council-accepts-a-ledger"]),false);
 assert.equal(visible(["workshop-choose-the-quantum-method-that-matches-the-puzzle"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(fastFourierTransformLayers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-combine-the-two-small-patterns-into-one-spectrum";
 const trials=[[[["blocks","run"],"手前の組 1、0、1、0"],[["alternate","run"],"手前の組 1、1、1、1"]],[[["plain","run"],"一つずつ調べた結果と 合わない"],[["rotate","run"],"一つずつ調べた結果と 八つとも合う"]],[[["pattern","compare","run"],"分けて計算 12回"],[["single","compare","run"],"一つずつ計算 64回"]]];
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
