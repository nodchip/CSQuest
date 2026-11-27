import test from 'node:test';
import assert from 'node:assert/strict';
import {bendTrials,splitCurve,weightedCurvePoint} from '../src/garden-bend-path.js';
import {bezierAt,bezierHeights,bezierParameters} from '../src/bezier.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const id='garden-bend-path';

test('多項式の係数と基底の変換を確かめる',()=>{
 assert.match(bendTrials.combine.run([0]).lines[0],/\(3, 0, 5\).*4.25/);
 assert.match(bendTrials.basis.run([1]).lines[0],/\(1, 2, 3\)/);
 assert.match(bendTrials.basis.run([0]).lines[0],/\(1, 2, 0\)/);
 assert.match(bendTrials.inner.run([0]).lines[0],/積分は 0.25/);
 assert.match(bendTrials.inner.run([2]).lines[0],/0、0、0/);
});

test('ベルンシュタインの重みと二段階の補間で同じ点を作る',()=>{
 assert.deepEqual(splitCurve(4,.25),{left:[.5,1],right:[2.5,3],point:[1,1.5]});
 for(const height of bezierHeights)for(const ratio of bezierParameters){
  const {weights,point}=bezierAt(height,ratio);
  assert.equal(weights.reduce((sum,x)=>sum+x,0),1);
  assert.deepEqual(weightedCurvePoint(height,weights),point);
  assert.deepEqual(splitCurve(height,ratio).point,point);
 }
 assert.deepEqual(bendTrials.weights.run([2]).plot.point,[3,1.5]);
 assert.deepEqual(bendTrials.shape.run([2]).plot.point,[2,2]);
 assert.deepEqual(bendTrials.shape.run([0]).plot.point,[2,1]);
});

test('正答と六場面の進行が一致し、光の写り方を調べると開く',()=>{
 const quest=newEntrances[id],trials=Object.values(bendTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.match(quest.scenarios[index].operationTrial,/^msf-bend-/);
  for(const selection of [[],[0],[1],[2],[3],[0,1],[2,2]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-projected-light']),false);
 assert.equal(visible(['garden-projected-light','garden-compress-patterns']),true);
});
