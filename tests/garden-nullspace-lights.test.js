import test from 'node:test';
import assert from 'node:assert/strict';
import {gateLightTrials,gateMatrixMarkup} from '../src/garden-nullspace-lights.js';
import {nullspaceOutput} from '../src/nullspace-gates.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

const id='garden-nullspace-lights';

test('二つの行への内積から、全消灯と打ち消し合う入力を見分ける',()=>{
 assert.deepEqual(gateLightTrials.sample.answer,[1,2,3]);
 assert.match(gateLightTrials.sample.run([0]).lines[0],/\(0, -1\)/);
 assert.equal(gateLightTrials.sample.run([1,3]).ok,false);
 assert.match(gateLightTrials.perpendicular.run([0]).lines[1],/直交補空間/);
 assert.deepEqual(nullspaceOutput(0,[1,-1,1]),[0,0]);
 assert.deepEqual(nullspaceOutput(0,[1,-1,0]),[0,-1]);
});

test('重複する行の零空間と、平行移動された解の集合を確かめる',()=>{
 assert.match(gateMatrixMarkup('msf-null-plane'),/<th scope="row">2<\/th><td>2<\/td><td>2<\/td><td>0<\/td>/);
 for(const [a,b] of [[2.5,-10],[0,1],[-3.5,1.01]]){
  assert.deepEqual(nullspaceOutput(1,[a,-a,b]),[0,0]);
  assert.deepEqual(nullspaceOutput(1,[1+a,-a,b]),[1,2]);
 }
 assert.match(gateLightTrials.plane.run([2]).lines[2],/次元は１.*次元は２/);
 assert.match(gateLightTrials.shifted.run([1]).lines[0],/\(1, 2\).*\(0, 0\)/);
 assert.match(gateLightTrials.dimension.run([2]).lines[1],/どちらの基底も二本/);
});

test('七つの試行と進行判定が一致し、部分空間の依頼から開く',()=>{
 const quest=newEntrances[id],trials=Object.values(gateLightTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.match(quest.scenarios[index].operationTrial,/^msf-null-/);
  for(const choices of [[],[0],[1],[2],[3],[4],[0,1],[1,2],[1,2,3],[3,2,1],[1,1,3]]){
   assert.equal(trial.run(choices).ok,checkNewEntrance(id,index,choices));
  }
 }
 const available=done=>lateRegionQuestGroups('garden',done,false).find(group=>group.quests.includes(id)).available;
 assert.deepEqual(available([]),['garden-subspace-paths']);
 assert.deepEqual(available(['garden-subspace-paths']),['garden-subspace-paths',id]);
});
