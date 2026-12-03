import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {turnThreeLightGates} from '../src/workshop-turn-three-gates-to-guide-the-light.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=turnThreeLightGates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.single.run([trials.single.answer].flat()).plot.rows.map(r=>r[2]),["b、a","a、−b","(a＋b)/√2、(a−b)/√2"]);
 assert.deepEqual(trials.sequence.run([trials.sequence.answer].flat()).plot.rows.map(r=>r[3]),["0%／100%","100%／0%","100%／0%"]);
 assert.deepEqual(trials.complex.run([trials.complex.answer].flat()).plot.rows.map(r=>r[3]),["64%／36%","36%／64%","50%／50%"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-three-gates-to-guide-the-light';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-paired-marks-from-two-towers"]),false);
 assert.equal(visible(["workshop-decide-when-to-read-the-light"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(turnThreeLightGates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-turn-three-gates-to-guide-the-light";
 const trials=[[[["run"],"出た印の割合 64%、36%"],[["gate:reverse","run"],"出た印の割合 36%、64%"],[["gate:join","run"],"出た印の割合 98%、2%"]],[[["join","join","run"],"出た印の割合 100%、0%"],[["clear","join","cross","join","run"],"出た印の割合 100%、0%"],[["clear","join","reverse","join","run"],"出た印の割合 0%、100%"]],[[["run"],"出た印の割合 64%、36%"],[["count:2","run"],"はじめの光に戻ったか 戻った"],[["gate:reverse","count:1","run"],"はじめの光に戻ったか 変わった"],[["count:2","run"],"はじめの光に戻ったか 戻った"],[["gate:join","count:1","run"],"出た印の割合 50%、50%"],[["count:2","run"],"はじめの光に戻ったか 戻った"]]];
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
