import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateTestsFromReservationModel} from '../src/workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=generateTestsFromReservationModel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["確認済み","拒否","確認済みのまま"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["1と2は内側・境界","0は最低より小さく、3は残席2より多い","受付、拒否、残席と既存の申込みを確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-select-different-tests-for-contracts-speed-and-authorized-access"]),false);
 assert.equal(visible(["workshop-choose-unit-integration-system-acceptance-and-regression-testing"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(generateTestsFromReservationModel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries";
 const trials=[[[["run"],"残った席 1席"],[["state:sold","run"],"窓口の返事 席が足りない"],[["state:saved","run"],"窓口の返事 前の印を返した"]],[[["run"],"残席 1席"],[["count:edge","run"],"残席 0席"],[["count:zero","run"],"返事 人数を確かめてほしい"],[["count:over","run"],"返事 席が足りない"]]];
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
