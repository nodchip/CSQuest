import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {interactiveSurveyPlot} from '../src/workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=interactiveSurveyPlot;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["4","10","2"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["回数か％か。棒に対応する港と数値が分かる","棒の始まる位置と使う尺度を確認","表からも元の値や割合を読める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis"]),false);
 assert.equal(visible(["workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(interactiveSurveyPlot).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {harborDelayValues} from '../src/workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset.js';

test('both scales are derived from the same three harbor records',()=>{
 assert.deepEqual(harborDelayValues('count').map(x=>x.value),[4,10,2]);
 assert.deepEqual(harborDelayValues('rate').map(x=>x.value),[20,10,5]);
});

test('trial results determine advancement',()=>{
 const id="workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset";
 const trials=[[[["mode:count","run"],"一番大きな値 西の10便"],[["mode:rate","run"],"一番大きな値 東の20％"]],[[["bars:rate","scale:count","table:count","run"],"棒と目盛りの単位が違う"],[["scale:rate","run"],"棒と表が別の数え方"],[["table:rate","run"],"棒・目盛り・表がそろった"]]];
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
