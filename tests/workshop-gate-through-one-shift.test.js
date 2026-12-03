import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGateThroughOneShiftTrials} from '../src/workshop-gate-through-one-shift.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGateThroughOneShiftTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[2,0,3,1],0,2]);
 assert.deepEqual(trials.configuration.run([trials.configuration.answer].flat()).plot.rows.map(r=>r[0]),["赤：待機","橙：通路確認","緑：通行可","橙：戸を閉める","赤：作業終了"]);
 assert.deepEqual(trials.journey.run([trials.journey.answer].flat()).plot.rows.map(r=>r[2]),["赤：待機","橙：通路確認","緑：通行可","橙：戸を閉める","赤：待機","赤：作業終了","赤：作業終了"]);
 assert.deepEqual(trials.alternative.run([trials.alternative.answer].flat()).plot.rows.map(r=>r[2]),["緑：通行可","赤：待機","赤：作業終了"]);
 assert.deepEqual(trials.repairs.run([trials.repairs.answer].flat()).plot.rows.map(r=>r[2]),["赤：待機","橙：通路確認","赤：待機","赤：待機","橙：通路確認","緑：通行可","橙：戸を閉める","赤：待機","赤：作業終了"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-gate-through-one-shift';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='clock-state-and-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-signals-and-marks"]),false);
 assert.equal(visible(["workshop-a-clock-to-keep-bits"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGateThroughOneShiftTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-gate-through-one-shift";
 const trials=[[[["run"],"橙：通路確認"],[["place:stopped","run"],"赤：作業終了"]],[[["request","clear","run"],"緑：通行可"],[["passed","shut","run"],"赤：待機"]],[[["run"],"赤：待機"],[["place:checking","run"],"緑：通行可"],[["place:stopped","run"],"赤：作業終了"]],[[["request","blocked","clear","run"],"赤：待機"],[["request","clear","passed","shut","end","request","run"],"赤：作業終了"]]];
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
