import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {projectionTrial,projectionTrials,removeProjection} from '../src/garden-projected-light.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const id='garden-projected-light';
const u=[1,1,0],v=[1,0,1],q=[1,-1,2];

test('重なる分を引くと直交し、従属する矢印は零が残る',()=>{
 assert.deepEqual(removeProjection(v,u),{factor:0.5,remainder:[0.5,-0.5,1]});
 assert.deepEqual(removeProjection([2,2,0],u),{factor:2,remainder:[0,0,0]});
 assert.throws(()=>removeProjection(v,[0,0,0]),RangeError);
 assert.match(projectionTrials.orthogonalize.run([0]).lines[0],/内積は -1/);
 assert.match(projectionTrials.orthogonalize.run([1]).lines[0],/内積は 0/);
});

test('二つの基底で同じ点が得られ、ほかの係数の残差は残る',()=>{
 const expected={point:[3,2,1],residual:[1,-1,-1],error:3,dots:[0,0]};
 assert.deepEqual(projectionTrial([u,q],[2.5,.5]),expected);
 assert.deepEqual(projectionTrial([u,v],[2,1]),expected);
 assert.deepEqual(projectionTrial([u,v],[2.5,2]),{
  point:[4.5,2.5,2],residual:[-.5,-1.5,-2],error:6.5,dots:[-2,-2.5],
 });
 const other=projectionTrial([u,v],[1.5,1]);
 assert.equal(other.residual.reduce((sum,value)=>sum+value,0),0);
 assert.equal(other.error,3.5);
 assert.match(projectionTrials.leastSquares.run([1]).lines[2],/3 に.*0.5 を足した/);
 assert.equal(projectionTrials.leastSquares.run([1]).ok,false);
});

test('各段階を検証し、庭の二つの先行課題から開く',()=>{
 const quest=newEntrances[id],trials=Object.values(projectionTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  for(const choices of [[],[0],[1],[2],[3],[0,1],[2,2]]){
   assert.equal(trial.run(choices).ok,checkNewEntrance(id,index,choices));
  }
 }
 const opened=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(opened(['garden-subspace-paths']),false);
 assert.equal(opened(['garden-subspace-paths','garden-nullspace-lights']),true);
});

test('the two lamps and three error samples are computed before advancing',()=>{
 const expected=[
  [
   [["run"],"最初の灯と同じ向きの残り -1"],
   [["pull:half","run"],"最初の灯と同じ向きの残り 0、二つの灯で別々に調整できるか できる"],
   [["pull:none","run"],"最初の灯と同じ向きの残り 1"],
  ],
  [
   [["run"],"引いた最初の灯 2本分、調整した灯 赤0・緑0・青0、新しい向き 残らなかった"],
   [["sample:different","run"],"新しい向き 残った"],
  ],
  [
   [["run"],"見本との差 赤1.5・緑-1.5・青0、差をそれぞれ二乗して足した値 4.5"],
   [["second:calm","run"],"できた色 赤3・緑2・青1、見本との差 赤1・緑-1・青-1"],
   [["first:bright","second:bright","run"],"差をそれぞれ二乗して足した値 53"],
  ],
  [
   [["run"],"どちらの向きにも残らない"],
   [["levels:under","run"],"まだそれぞれの向きに残る"],
  ],
  [
   [["run"],"残った差 -2と-2.5、二本の調整でまだ近づけるか 戻して調整できる"],
   [["levels:joint","run"],"残った差 0と0、二本の調整でまだ近づけるか これ以上は近づかない"],
  ],
  [
   [["run"],"差を二乗して足した値 3"],
   [["levels:less","run"],"差を足した値 0、差を二乗して足した値 3.5"],
   [["levels:separate","run"],"差を二乗して足した値 6.5"],
  ],
 ];
 for(const [stage,comparisons] of expected.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment('garden-projected-light',stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment('garden-projected-light',stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
