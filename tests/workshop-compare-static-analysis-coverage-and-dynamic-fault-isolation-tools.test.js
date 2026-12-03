import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareAnalysisAndFaultIsolationTools} from '../src/workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareAnalysisAndFaultIsolationTools;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["構文や決めた規則。実行しなくても調べられる範囲","実行した条件と通った行・分岐を数える","実行中の状態、例外、違反を検出した場合の記録"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["本物の申込みは使わない","失敗した処理を停止し、他の記録に影響しないかを見る","どの条件と場所、残った状態を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains"]),false);
 assert.equal(visible(["workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareAnalysisAndFaultIsolationTools).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools";
 const trials=[[[["run"],"数を置く欄があるか"],[["method:trail","run"],"それぞれ別の道"],[["method:runtime","run"],"控えが読めなくなった場所"]],[[["run"],"受け付けた印と残席"],[["result:stop","run"],"置きっぱなしの札"],[["scope:ordinary","run"],"別の場所で試し直す"]]];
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
