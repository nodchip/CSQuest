import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateRemainingBugCountsFromTwoModels} from '../src/workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=estimateRemainingBugCountsFromTwoModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["５×４個","発見率と同じと仮定し、８÷0.4個","全体から見つけた８個を引く"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["発見率で割れない。試験方法を見直す","見積もりが偏る場合","重要な経路、見つけた問題の重大さと未確認を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools"]),false);
 assert.equal(visible(["workshop-automate-bounded-input-tests-and-log-failures-for-replay"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(estimateRemainingBugCountsFromTwoModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors";
 const trials=[[[["run"],"まだ見つけていない分 12件"],[["method:seeded","run"],"元からあった誤りの見積り 20件"],[["method:none","run"],"発見した割合が0なので計算できない"]],[[["run"],"別の種類の誤りも点検"],[["report:easy","run"],"同じ割合で見つかるかは分からない"],[["report:untested","run"],"重要な返事を試し"]]];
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
