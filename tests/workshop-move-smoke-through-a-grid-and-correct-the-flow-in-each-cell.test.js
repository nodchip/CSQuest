import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {smokePressureLoop} from '../src/workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=smokePressureLoop;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.inspect.run([trials.inspect.answer].flat()).plot.rows.map(r=>r[2]),["煙を左・右から入れ、どこが濃くなるか","流れの出入りが合わないときのずれ","投影前と後のずれを比較"]);
 assert.deepEqual(trials.project.run([trials.project.answer].flat()).plot.rows.map(r=>r[2]),["中央面で右の圧力−左の圧力が+1","外へ出る面は0のまま","右の圧力−左の圧力を引く"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["煙の出る位置と風向き","投影後の残りのずれ","時間を進めたときの濃さの位置"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-a-rigid-lantern-and-calculate-its-twist"]),false);
 assert.equal(visible(["workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(smokePressureLoop).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {advanceSmoke, initialSmokeState} from '../src/workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell.js';

test('the smoke solver projects flow, preserves the walls and responds to its inputs', () => {
 const initial=initialSmokeState();
 const still=advanceSmoke(initial);
 assert(still.density.every(value=>value===0));
 let withSmoke=initial;
 for(let i=0;i<9;i++) {
  withSmoke=advanceSmoke(withSmoke,2,i>=4?1:0);
  assert(withSmoke.projectedDivergence < withSmoke.initialDivergence * 0.05);
  assert(withSmoke.density.every(value=>Number.isFinite(value)&&value>=0&&value<=1));
  for(let face=0;face<8;face++) {
   assert.equal(withSmoke.u[9*face],0);
   assert.equal(withSmoke.u[9*face+8],0);
   assert.equal(withSmoke.v[face],0);
   assert.equal(withSmoke.v[64+face],0);
  }
 }
 assert(initial.density.every(value=>value===0));
 const left=advanceSmoke(initial,2), right=advanceSmoke(initial,5);
 assert(left.density[10]>left.density[13]);
 assert(right.density[13]>right.density[10]);
 assert.notDeepEqual(advanceSmoke(left),advanceSmoke(left,undefined,1));
});

test('trial results determine advancement',()=>{
 const id="workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell";
 const trials=[[[["run"],"流れを直した後の差 0.000110"],[["source:east","run"],"煙の中心の横位置 5"]],[[["run"],"煙の中心の横位置 1.996"],[["wind:right","run"],"煙の中心の横位置 2.989"],[["source:east","run"],"煙の中心の横位置 5.62"],[["wind:left","run"],"煙の中心の横位置 4.011"]],[[["run"],"煙の濃さの合計 1.062"],[["wind:again","run"],"煙の濃さの合計 1.29"],[["wind:right","run"],"煙の中心の横位置 2.069"],[["turns:3","run"],"煙の中心の横位置 2.465"]]];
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
