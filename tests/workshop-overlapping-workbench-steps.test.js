import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOverlappingWorkbenchStepsTrials} from '../src/workshop-overlapping-workbench-steps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOverlappingWorkbenchStepsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.timeline.run([trials.timeline.answer].flat()).plot.rows.map(r=>r[3]),["—","—","青","緑","赤","白"]);
 assert.deepEqual(trials.performance.run([trials.performance.answer].flat()).plot.rows.map(r=>r[2]),["3拍","4拍","6拍","10拍"]);
 assert.deepEqual(trials.hazards.run([trials.hazards.answer].flat()).plot.rows.map(r=>r[1]),["1","3","3"]);
 assert.deepEqual(trials.hazards.run([trials.hazards.answer].flat()).plot.rows.map(r=>r[2]),["4拍","5拍","4拍"]);
 assert.deepEqual(trials.slow.run([trials.slow.answer].flat()).plot.rows.map(r=>r[2]),["1拍に1枚","2拍に1枚","1拍に1枚"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-overlapping-workbench-steps';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='computer-building-blocks')?.available.includes(id)??false;
 assert.equal(visible(["workshop-requests-across-a-bridge"]),false);
 assert.equal(visible(["workshop-trace-the-ledger-failure"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOverlappingWorkbenchStepsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-overlapping-workbench-steps";
 const trials=[[[["tick","tick","tick","run"],"仕上げ台 青"],[["tick","tick","tick","run"],"仕上がり 4枚"]],[[["run"],"全部の板 12拍"],[["pace:overlap","run"],"全部の板 6拍"],[["count:single","run"],"全部の板 3拍"]],[[["run"],"青の数 1"],[["rule:stall","run"],"青の数 3"],[["rule:forward","run"],"青の数 3"]],[[["run"],"仕上がり間隔 1拍"],[["check:2","run"],"仕上がり間隔 2拍"]]];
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
