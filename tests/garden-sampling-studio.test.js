import assert from 'node:assert/strict';
import test from 'node:test';
import {
 captureGrid,lampSamples,quantizedSamples,samplingTrials,sharedCoverage,triangleRaster,
} from '../src/garden-sampling-studio.js';
import {centerPixels,edgeSamples} from '../src/raster.js';
import {newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('rasterization uses the three edges, can normalize winding and returns no degenerate coverage',()=>{
 const vertices=[[0,0],[4.7,0],[0,4.7]];
 const center=[[.5,.5]];
 const coverage=triangleRaster(vertices,5,center,'top-left');
 assert.deepEqual(coverage,triangleRaster(vertices.slice().reverse(),5,center,'top-left'));
 assert.deepEqual(coverage.flatMap((value,index)=>value?[index]:[]),centerPixels());
 assert.deepEqual(triangleRaster([[0,0],[1,1],[2,2]],2,center),[0,0,0,0]);
 const skewed=[[0,0],[3,1],[1,3]];
 const expected=Array.from({length:9},(_,index)=>{
  const x=index%3+.5,y=Math.floor(index/3)+.5;
  return Number(3*y>=x&&3*x>=y&&x+y<=4);
 });
 assert.deepEqual(triangleRaster(skewed,3,center),expected);
});

test('top-left inclusion covers adjacent triangles once and edge sampling gives fractional coverage',()=>{
 assert.deepEqual(sharedCoverage('both'),[1,2,2,1]);
 assert.deepEqual(sharedCoverage('top-left'),[1,1,1,1]);
 assert.deepEqual(sharedCoverage('none'),[1,0,0,1]);
 assert.equal(captureGrid(5,false)[4],0);
 assert.equal(captureGrid(5,true)[4],edgeSamples().length/4);
 assert.equal(captureGrid(5,true)[4],.25);
 assert.equal(captureGrid(5,false).length,25);
 assert.equal(captureGrid(10,false).length,100);
});

test('a slow capture aliases two different lights, and quantization separates range loss from binning',()=>{
 assert.deepEqual(lampSamples(4),{slow:[5,10,5,0],fast:[5,10,5,0]});
 const samples=lampSamples(12);
 assert.equal(samples.fast.length,12);
 assert.notDeepEqual(samples.fast,samples.slow);
 assert.deepEqual(quantizedSamples().map(({code,clipped})=>[code,clipped]),[
  ['00',false],['00',false],['01',false],['11',false],['11',true],
 ]);
});

test('original analog copying, exact copying, transcoding and damage are separate operations',()=>{
 const copied=samplingTrials.copies.run([0]).lines;
 const archived=samplingTrials.archive.run([2]).lines;
 assert.match(copied[0],/2.2・5.1・8.4・4.3 → 2.6・4.7・8.8・3.9/);
 assert.match(copied[1],/2・5・8・4 → 2・5・8・4/);
 assert.match(archived[1],/2・5・8・4 → 2・6・8・4/);
 assert.match(archived[2],/2・5・8・4 → 2・5・欠損・4/);
});

test('recording is available after both moving-image quests and validates all nine operations',()=>{
 const available=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,true),questGroupPlans.garden,done)
  .flatMap(group=>group.available);
 const questId='garden-sampling-studio';
 assert(!available(['garden-frame-works']).includes(questId));
 assert(available(['garden-frame-works','garden-media-choices']).includes(questId));
 const {scenarios}=newEntrances[questId];
 assert.equal(scenarios.length,9);
 for(const [index,[id,trial]] of Object.entries(samplingTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'git-sample-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
