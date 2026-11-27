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
  assert.match(quest.scenarios[index].operationTrial,/^msf-project-/);
  for(const choices of [[],[0],[1],[2],[3],[0,1],[2,2]]){
   assert.equal(trial.run(choices).ok,checkNewEntrance(id,index,choices));
  }
 }
 const opened=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(opened(['garden-subspace-paths']),false);
 assert.equal(opened(['garden-subspace-paths','garden-nullspace-lights']),true);
});
