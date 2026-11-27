import assert from 'node:assert/strict';
import test from 'node:test';
import {colorPerceptionTrials,combinedResponse,idealInk} from '../src/garden-color-perception.js';
import {relativeLuminance} from '../src/endgame-text-contrast.js';
import {newEntrances} from '../src/new-entrances.js';

test('different light combinations can produce the same three modeled responses',()=>{
 assert.deepEqual(combinedResponse(['A']),[8,3,0]);
 assert.deepEqual(combinedResponse(['D']),[2,1,7]);
 assert.deepEqual(combinedResponse(['A','B']),[11,11,8]);
 assert.deepEqual(combinedResponse(['C','D']),[11,11,8]);
});

test('light adds components while ideal ink filters and black reduce reflection',()=>{
 assert.equal(colorPerceptionTrials.additive.run([0]).plot.samples[0],'#ffff00');
 assert.deepEqual(idealInk([1,0,1,0]),[0,1,0]);
 assert.deepEqual(idealInk([1,1,1,0]),[0,0,0]);
 assert.deepEqual(idealInk([0,0,0,1]),[0,0,0]);
 assert.deepEqual(idealInk([0,0,0,.5]),[.5,.5,.5]);
});

test('changing HSV saturation retains peak RGB even though luminance may differ',()=>{
 const softened=colorPerceptionTrials.hsv.run([0]).plot;
 assert.deepEqual(softened.samples,['rgb(255, 0, 0)','rgb(255, 128, 128)']);
 assert.equal(relativeLuminance([255,0,0]),.2126);
 assert.equal(relativeLuminance([0,0,255]),.0722);
 assert(Math.abs(relativeLuminance([128,128,128])-.21586)<.0001);
 assert(relativeLuminance([255,128,128])>relativeLuminance([255,0,0]));
});

test('tone mapping can keep highlight differences that clipping would erase',()=>{
 const clipped=colorPerceptionTrials.tones.run([0]).plot;
 const compressed=colorPerceptionTrials.tones.run([2]).plot;
 assert.match(clipped.caption,/63・137・255・255・255/);
 assert.match(compressed.caption,/62・124・188・231・248/);
 assert.equal(new Set(clipped.samples).size,3);
 assert.equal(new Set(compressed.samples).size,5);
});

test('all eight color and tone trials gate their corresponding stage',()=>{
 const {scenarios}=newEntrances['garden-color-perception'];
 assert.equal(scenarios.length,8);
 for(const [index,[id,trial]] of Object.entries(colorPerceptionTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'git-color-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
