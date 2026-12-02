import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {surfaceEdgeContacts} from '../src/workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=surfaceEdgeContacts;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.triangle.run([trials.triangle.answer].flat()).plot.rows.map(r=>r[2]),["面に載り、x≥0、y≥0、x+y≤2","真上からは甲と重なる","面上で x+y＝2.5"]);
 assert.deepEqual(trials.edges.run([trials.edges.answer].flat()).plot.rows.map(r=>r[2]),["(1,0,0)","(0,1,0.2)","(0,1,0)"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-a-motion-recording-that-can-include-each-performer"]),false);
 assert.equal(visible(["workshop-judge-when-round-cargo-touches-and-predict-its-rebound"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(surfaceEdgeContacts).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions";
 const trials=[[[["measure","run"],"接触 触れた"],[["raise","measure","run"],"すき間 0.1"],[["outside","measure","run"],"輪郭 外側"]],[[["measure","run"],"すき間 0.2"],[["lower","measure","run"],"接触 触れた"],[["shorten","measure","run"],"すき間 0.5"]]];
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
