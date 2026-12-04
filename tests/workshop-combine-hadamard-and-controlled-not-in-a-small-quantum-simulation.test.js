import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareQuantumMeasurements} from '../src/workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareQuantumMeasurements;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["00","最初の目盛りで0と1の振幅が等しくなる","最初が1の成分で、二つ目も1になる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["0と1が各1/2","最後に測ると0が確率1","各試行は一つの結果。有限回の観測数は確率どおりに割り切れないことがある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases"]),false);
 assert.equal(visible(["workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareQuantumMeasurements).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation";
 const trials=[[[["split","sample","run"],"10 50％"],[["link","sample","run"],"11 50％"],[["clear","link","split","sample","run"],"10 50％"]],[[["final","sample","run"],"最後に出る印 0が100％、1が0％"],[["middle","sample","run"],"最後に出る印 0が50％、1が50％"]]];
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
