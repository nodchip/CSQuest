import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {validationToolChoicesCoverageAndData} from '../src/workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=validationToolChoicesCoverageAndData;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["通った分岐や行と、まだ通っていない箇所","実行せずに構文、型の条件、規約などを調べる","与えた範囲で、想定した性質や結果が保たれるか実行して見る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["架空の個数と許された範囲。失敗をもう一度試せる情報","合否、期待と結果、測ったコードの範囲","他の端末や利用者、入力の意味、長い時間の動き"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators"]),false);
 assert.equal(visible(["workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(validationToolChoicesCoverageAndData).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation";
 const trials=[[[["run"],"通った仕事と空欄が見分けられる"],[["tool:inspect","run"],"名前を入れる欄が分かれている"],[["tool:generate","run"],"窓口の返事を繰り返し確認"]],[[["run"],"通らなかった札 ない"],[["range:bounds","run"],"通らなかった札 0、3"]]];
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
