import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reservationTestMatrixAndDataGeneration} from '../src/workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reservationTestMatrixAndDataGeneration;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["新規、途中から再開","空きあり、ちょうど、満員、許可しない形式","狭い画面と広い画面、場所を指す操作とキーでの操作"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["残席2・希望2、確認して残席0","以前の受付を読み、残席の重複変更をしない","残席0、受付なし。次の便を案内"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-unit-integration-system-acceptance-and-regression-testing"]),false);
 assert.equal(visible(["workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reservationTestMatrixAndDataGeneration).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data";
 const trials=[[[["run"],"返事と残席を同時に読めるか"],[["screen:narrow","run"],"全部の札が見えるか"],[["input:key","run"],"決める鍵で開く"],[["screen:wide","run"],"返事と残席を同時に読めるか"]],[[["run"],"残席 0席"],[["card:saved","run"],"前の印を返した"],[["card:sold","run"],"次の便を案内する"],[["card:invalid","run"],"人数を確かめてほしい"]]];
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
