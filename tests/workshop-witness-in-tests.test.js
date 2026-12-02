import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWitnessInTestsTrials} from '../src/workshop-witness-in-tests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWitnessInTestsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.cases.run([trials.cases.answer].flat()).plot.rows.map(r=>r[1]),["2","3","-1","0","5"]);
 assert.deepEqual(trials.cases.run([trials.cases.answer].flat()).plot.rows.map(r=>r[2]),["2","3","4","0","5"]);
 assert.deepEqual(trials.constraint.run([trials.constraint.answer].flat()).plot.rows.map(r=>r[2]),["2","なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-witness-in-tests';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-practice')?.available.includes(id)??false;
 assert.equal(visible(["workshop-one-worker-at-a-time"]),false);
 assert.equal(visible(["workshop-allocation-with-proof"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWitnessInTestsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-witness-in-tests";
 const trials=[[[["run"],"帰りの荷 -1"],[["version:new","run"],"帰りの荷 4"],[["input:three","run"],"帰りの荷 0"]],[[["run"],"失敗する数 2"],[["version:new","run"],"失敗する数 なし"]],[[["search","run"],"失敗した札 2"],[["save","run"],"点検帳に残した札 2"],[["repair","retry","run"],"残した札で帰った荷 4"]],[[["run"],"点検帳の札を試した結果 -1"],[["version:new","run"],"点検帳の札を試した結果 4"]]];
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
