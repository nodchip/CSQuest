import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {technicalDebtChangeCostComparison} from '../src/workshop-decide-when-repeated-change-costs-justify-a-small-refactor.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=technicalDebtChangeCostComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["10分","2分","他の変更と誤りの発生は未確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["長く使うものか、まもなく廃止するか","既存の利用方法・回帰確認・一時の作業量","実際にかかった時間と不具合を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decide-when-repeated-change-costs-justify-a-small-refactor';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results"]),false);
 assert.equal(visible(["workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(technicalDebtChangeCostComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-decide-when-repeated-change-costs-justify-a-small-refactor";
 const trials=[[[["run"],"手直しを終えるまでの合計 10分"],[["plan:joined","run"],"手直しを終えるまでの合計 47分"],[["changes:five","run"],"手直しを終えるまでの合計 55分"],[["changes:six","run"],"手直しを終えるまでの合計 57分"],[["plan:same","run"],"手直しを終えるまでの合計 60分"]],[[["run"],"まとめる手間を含めて考える"],[["future:longer","run"],"小さな範囲でまとめる"],[["future:observed","run"],"実際にかかった時間と誤った箇所"]]];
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
