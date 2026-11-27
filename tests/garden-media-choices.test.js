import assert from 'node:assert/strict';
import test from 'node:test';
import {frameStore,mediaTrials,paletteSample} from '../src/garden-media-choices.js';
import {newEntrances} from '../src/new-entrances.js';

test('the five media deliverables honor transparency, content, compatibility and capacity',()=>{
 for(const [scene,answer] of Object.entries({photo:2,logo:0,banner:1,song:2,story:1})){
  const trial=mediaTrials[scene];
  assert.equal(trial.answer,answer);
  assert.equal(trial.run([answer]).ok,true);
  assert.equal(trial.run([(answer+1)%3]).ok,false);
 }
 assert.match(mediaTrials.photo.run([0]).lines.join(' '),/容量上限/);
 assert.match(mediaTrials.logo.run([1]).lines.join(' '),/半透明/);
 assert.match(mediaTrials.song.run([0]).lines.join(' '),/再生器/);
 assert.match(mediaTrials.story.run([0]).lines.join(' '),/音声がありません/);
});

test('palette indices can survive encoding while quantization changes samples',()=>{
 assert.deepEqual(paletteSample(),[
  {value:7,index:0,restored:0},{value:12,index:0,restored:0},
  {value:126,index:1,restored:85},{value:250,index:3,restored:255},{value:255,index:3,restored:255},
 ]);
});

test('raster enlargement and vector redrawing yield different output grids',()=>{
 const count=choice=>mediaTrials.vector.run([choice]).plot.samples.filter(color=>color==='#7d4990').length;
 assert.equal(count(0),120);
 assert.equal(count(1),96);
});

test('the suitable storage strategy changes with memory and rendering time',()=>{
 const tightCapacity=frameStore(10,96000);
 const tightTime=frameStore(4,1000000);
 assert.deepEqual(tightCapacity.map(method=>method.bytes),[589824,20]);
 assert.deepEqual(tightTime.map(method=>method.ms),[2,8]);
 assert.deepEqual(tightCapacity.map(method=>method.possible),[false,true]);
 assert.deepEqual(tightTime.map(method=>method.possible),[true,false]);
 assert.deepEqual(frameStore(2,1000).map(method=>method.possible),[false,false]);
});

test('all eight stages check decisions and reject absent or mixed options',()=>{
 const {scenarios}=newEntrances['garden-media-choices'];
 assert.equal(scenarios.length,8);
 for(const [index,[id,trial]] of Object.entries(mediaTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'git-media-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
