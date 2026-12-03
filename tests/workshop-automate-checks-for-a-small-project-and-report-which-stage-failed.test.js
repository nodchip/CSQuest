import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {automateSmallProjectVerification} from '../src/workshop-automate-checks-for-a-small-project-and-report-which-stage-failed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=automateSmallProjectVerification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["実行する道具の版と対象の記録","決めた入力。失敗すれば次の検査条件を明示","できた成果から動作と出力を確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["生成と実行の結果は未確認","動かせるが、決めた期待を満たしていない","実行した範囲で合格。まとめた記録を読める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-automate-checks-for-a-small-project-and-report-which-stage-failed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation"]),false);
 assert.equal(visible(["workshop-review-a-route-change-together-using-an-observable-regression"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(automateSmallProjectVerification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-automate-checks-for-a-small-project-and-report-which-stage-failed";
 const trials=[[[["run"],"窓口の試しを完了"],[["attempt:writing","run"],"組み立てた机と窓口の動き"],[["attempt:mismatch","run"],"窓口の返事が期待と違った"]],[[["run"],"どの机かは分からない"],[["note:trace","version:different","run"],"結果は前の机のもの"],[["version:same","run"],"試した控えはこの机のものと分かった"]]];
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
