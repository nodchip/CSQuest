import assert from 'node:assert/strict';
import test from 'node:test';
import {gardenStereo,inCamera,pathEdges,perspective,viewingTrials} from '../src/garden-viewing-geometry.js';
import {stereoExpected} from '../src/stereo-depth.js';
import {newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('projection divides both coordinates by depth and scales with the image plane',()=>{
 assert.deepEqual(perspective([2,4,2]),[1,2,1]);
 assert.deepEqual(perspective([2,4,8]),[.25,.5,1]);
 assert.deepEqual(perspective([2,4,8],2),[.5,1,2]);
 assert.deepEqual(perspective([1,2,2]),perspective([2,4,4]));
 assert.notDeepEqual(perspective([1,2,2]),perspective([2,2,2]));
 assert.equal(perspective([1,1,0]),null);
 assert.equal(perspective([1,1,-1]),null);
});

test('camera coordinates translate then rotate by the inverse of the pose',()=>{
 const origin=[1,1,1],world=[5,2,3];
 const relative=inCamera(world,origin,90);
 const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-10);
 relative.forEach((value,index)=>close(value,[-2,1,4][index]));
 perspective(relative).forEach((value,index)=>close(value,[-.5,.25,1][index]));
 assert.deepEqual(inCamera(world,origin,0),[4,1,2]);
 assert.match(viewingTrials.motion.run([1]).lines[1],/-0.25・0.25/);
});

test('the projected parallel path approaches its vanishing point',()=>{
 assert.deepEqual(pathEdges(2),[[0,-1,2],[4,-1,2]]);
 assert.deepEqual(pathEdges(8),[[1.5,-.25,2],[2.5,-.25,2]]);
 assert(pathEdges(1000).every(([x,y])=>Math.abs(x-2)<.005&&Math.abs(y)<.005));
});

test('parallel stereo cameras produce less disparity with distance and none with zero separation',()=>{
 assert.deepEqual(gardenStereo(2,2),stereoExpected('near'));
 assert.deepEqual(gardenStereo(4,2),stereoExpected('far'));
 assert.deepEqual(gardenStereo(2,0),stereoExpected('same'));
 assert.deepEqual(gardenStereo(8,2),{left:.25,right:-.25,disparity:.5});
 assert.equal(gardenStereo(8,1).disparity,.25);
});

test('the viewing group follows both recording quests and each stage checks its choice',()=>{
 const available=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,true),questGroupPlans.garden,done)
  .flatMap(group=>group.available);
 const questId='garden-viewing-geometry';
 assert(!available(['garden-sampling-studio']).includes(questId));
 assert(available(['garden-sampling-studio','garden-color-perception']).includes(questId));
 const {scenarios}=newEntrances[questId];
 assert.equal(scenarios.length,9);
 for(const [index,[id,trial]] of Object.entries(viewingTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'git-view-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
