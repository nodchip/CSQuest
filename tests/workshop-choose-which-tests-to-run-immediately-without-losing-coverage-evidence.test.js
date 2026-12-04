import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {coverageVersusFeedbackTime} from '../src/workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=coverageVersusFeedbackTime;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["予約の通常・拒否・境界","変えた画面と保存の読み戻し","複数の幅や保存、広い回帰"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["環境が独立なら完了までの時間を短くできる","影響を外した場合の根拠を示す","版と環境を記録し、結果を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-automate-checks-for-a-small-project-and-report-which-stage-failed"]),false);
 assert.equal(visible(["workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(coverageVersusFeedbackTime).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence";
 const trials=[[[["run"],"返事がそろうまで 2分"],[["plan:main","run"],"返事がそろうまで 8分"],[["mode:parallel","run"],"返事がそろうまで 6分"],[["plan:everything","run"],"返事がそろうまで 20分"]],[[["run"],"今回の机は未確認"],[["evidence:new","run"],"幅や操作はまだ試していない"],[["evidence:full","run"],"今回の印で幅と操作も試した"]]];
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
