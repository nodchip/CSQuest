import assert from 'node:assert/strict';
import test from 'node:test';
import {frameTrials,moonFrames,moonOrder,movieBytes,packedImage} from '../src/garden-frame-works.js';
import {rasterTiming} from '../src/raster-timing.js';
import {newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('the ordering of stills controls the direction and low frame rates repeat stills',()=>{
 assert.deepEqual(moonOrder(false),[0.5,1.25,2,2.75]);
 assert.deepEqual(moonOrder(true),[2.75,2,1.25,0.5]);
 assert.deepEqual(moonFrames(2).map(item=>item.index),[0,0,1,1]);
 assert.deepEqual(moonFrames(4).map(item=>item.index),[0,1,2,3]);
 assert.deepEqual(frameTrials.order.run([0]).plot.frames.map(item=>item.position),[0.5,0.5,0.5,0.5]);
});

test('pixel components and row packing determine uncompressed storage',()=>{
 assert.equal(movieBytes(1,1,3).bytes,921600);
 assert.equal(movieBytes(1,1,4).bytes,1228800);
 assert.deepEqual(packedImage(13,4,4,4),{rowBytes:8,total:32});
 assert.deepEqual(packedImage(13,4,4,1),{rowBytes:7,total:28});
 assert.deepEqual(packedImage(16,4,1,1),{rowBytes:2,total:8});
});

test('uncompressed movie size multiplies the frame cost by duration and frame rate',()=>{
 assert.deepEqual(movieBytes(4,24,3),{frames:96,bytes:88473600});
 assert.deepEqual(movieBytes(2,30,4),{frames:60,bytes:73728000});
});

test('refresh, raster timing and active resolution have separate effects',()=>{
 const current=rasterTiming('small',60),hd=rasterTiming('hd',60),faster=rasterTiming('hd',120);
 assert.equal(current.activePixels,307200);
 assert.equal(current.totalTicks,420000);
 assert.equal(current.clockMHz,25.2);
 assert.equal(hd.clockMHz,74.25);
 assert.equal(faster.clockMHz,148.5);
 assert.equal(faster.frameMs,hd.frameMs/2);
 assert.match(frameTrials.budget.run([0]).lines.at(-1),/上限90 MHz.*60 Hz/);
});

test('the new group follows both drawing quests and all eight operations gate progression',()=>{
 const available=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,true),questGroupPlans.garden,done)
  .flatMap(group=>group.available);
 const questId='garden-frame-works';
 assert(!available(['garden-mosaic']).includes(questId));
 assert(available(['garden-mosaic','garden-output-works']).includes(questId));
 const {scenarios}=newEntrances[questId];
 assert.equal(scenarios.length,8);
 for(const [index,[id,trial]] of Object.entries(frameTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'git-frame-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
