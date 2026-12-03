import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runMatrixAndInterpretCodeAndEnvironmentCoverage} from '../src/workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=runMatrixAndInterpretCodeAndEnvironmentCoverage;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["50％","100％","すべての入力や組合せを示さない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["新規と再開を確かめる","同じ用件と読み戻しを確かめる","ここでは動かしていない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries"]),false);
 assert.equal(visible(["workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(runMatrixAndInterpretCodeAndEnvironmentCoverage).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage";
 const trials=[[[["run"],"実際に通った道 1通り／2通り"],[["sample:typical","run"],"実際に通った道 2通り／2通り"],[["sample:limits","run"],"今回の札が通った回数 4回"]],[[["run"],"新しい申し込みを受け付けた"],[["task:resume","run"],"いつもの小さい机で試した"],[["bench:wide","run"],"いつもの広い机で試した"],[["bench:other","run"],"使ったことのない机は未確認"]]];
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
