import assert from 'node:assert/strict';
import test from 'node:test';
import {fitPicture,outputTrials,printResolution,printSample} from '../src/garden-output-works.js';
import {newEntrances} from '../src/new-entrances.js';

test('preserving the aspect ratio makes either margins or cropping necessary',()=>{
 assert.deepEqual(fitPicture('contain'),{width:1440,height:1080,side:240,edge:0});
 assert.deepEqual(fitPicture('crop'),{width:1920,height:1440,side:0,edge:-180});
 assert.deepEqual(fitPicture('stretch'),{width:1920,height:1080,side:0,edge:0});
});

test('changing print size changes pixel density without resampling the source',()=>{
 assert.deepEqual(printResolution(3,2),{original:540000,pixelsPerInch:300,dotSites:[1800,1200]});
 assert.deepEqual(printResolution(6,4),{original:540000,pixelsPerInch:150,dotSites:[3600,2400]});
});

test('backlight, halftone and film sample outputs respond to the chosen preparation',()=>{
 assert.equal(new Set(outputTrials.lcd.run([0]).plot.samples).size,1);
 assert.match(outputTrials.lcd.run([1]).plot.caption,/通る光 1・1・0/);
 assert.match(outputTrials.lcd.run([2]).plot.caption,/通る光 0・1・1/);
 assert.deepEqual([0,1,2,3,4].map(level=>printSample(level).darkArea),[0,25,50,75,100]);
 assert.deepEqual(printSample(2).dots,[true,false,false,true]);
 const positive=outputTrials.film.run([0]).plot.samples;
 const negative=outputTrials.film.run([1]).plot.samples;
 assert.equal(positive.length,9);
 assert(positive.every((sample,index)=>sample!==negative[index]));
 assert.equal(new Set(outputTrials.film.run([2]).plot.samples).size,1);
});

test('all six operations reject the incorrect settings and incomplete choices',()=>{
 const {scenarios}=newEntrances['garden-output-works'];
 assert.equal(scenarios.length,6);
 for(const [index,[id,trial]] of Object.entries(outputTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'git-output-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
