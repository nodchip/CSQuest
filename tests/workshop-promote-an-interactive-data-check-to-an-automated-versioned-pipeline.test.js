import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {interactiveAnalysisAndDataPipeline} from '../src/workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=interactiveAnalysisAndDataPipeline;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["条件を変え、結果や抜けをその場で確かめる","取り込み、検証、集計、出力を決まった順で動かす","使った入力、条件、観測を残す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な列と使う値の種類を確かめる","決めた方法で保留し、担当に検査の結果を伝える","使った入力とルールの版、作った時点を記録する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel"]),false);
 assert.equal(visible(["workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(interactiveAnalysisAndDataPipeline).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline";
 const trials=[[[["bank:all","scope:all","run"],"当てはまる舟 20便"],[["bank:west","scope:late","run"],"当てはまる舟 2便"],[["bank:east","run"],"当てはまる舟 3便"]],[[["ledger:next","rule:strict","run"],"必要な数がそろっている"],[["ledger:incomplete","rule:fill","run"],"4便を掲示した（東岸は未確認）"],[["rule:strict","run"],"保留して係に返す"]]];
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
