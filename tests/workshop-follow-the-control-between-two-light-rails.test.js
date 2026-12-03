import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {controlTwoLightRails} from '../src/workshop-follow-the-control-between-two-light-rails.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=controlTwoLightRails;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.tensor.run([trials.tensor.answer].flat()).plot.rows.map(r=>r[1]),["1/√2","1/2","25%"]);
 assert.deepEqual(trials.controls.run([trials.controls.answer].flat()).plot.rows.map(r=>r[2]),["11","10","01","a、b、d、c"]);
 assert.deepEqual(trials.joint.run([trials.joint.answer].flat()).plot.rows.map(r=>r[1]),["00と10が同じ正の振幅","00と11が同じ正の振幅","00が正、11が負"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-the-control-between-two-light-rails';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-decide-when-to-read-the-light"]),false);
 assert.equal(visible(["workshop-turn-three-gates-to-guide-the-light"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(controlTwoLightRails).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-the-control-between-two-light-rails";
 const trials=[[[["run"],"四つの印が出る割合 50%、50%、0%、0%"],[["left:split","run"],"四つの出方の強さ 0.5、0.5、0.5、0.5"]],[[["input:00","run"],"出た二つの印 00"],[["input:10","run"],"出た二つの印 11"],[["watch:ba","run"],"出た二つの印 10"],[["input:01","run"],"出た二つの印 11"],[["watch:ab","run"],"出た二つの印 01"]],[[["run"],"四つの印が出る割合 50%、0%、50%、0%"],[["step:two","run"],"同じ印が出る割合 100%"],[["step:sign","run"],"同じ印が出る割合 100%"],[["step:two","view:diagonal","run"],"同じ印が出る割合 100%"],[["step:sign","run"],"違う印が出る割合 100%"]]];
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
