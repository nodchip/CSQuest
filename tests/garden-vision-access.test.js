import assert from 'node:assert/strict';
import test from 'node:test';
import {exhibitAnswer,grayContrast,pathLabels,runVisionExhibit,visionRamp,visionTrials} from '../src/garden-vision-access.js';
import {newEntrances} from '../src/new-entrances.js';

test('exposure integrates motion while flicker judgments depend on the observer criterion',()=>{
 assert.match(visionTrials.blur.run([1]).plot.caption,/50・0・0・50/);
 assert.match(visionTrials.blur.run([2]).plot.caption,/25・25・25・25/);
 const observations=visionTrials.flicker.run([1]).lines;
 assert.match(observations[0],/小さい灯 90 Hz、大きい灯 100 Hz/);
 assert.match(observations[1],/小さい灯 100 Hz、大きい灯 110 Hz/);
});

test('a constant central gray has different surrounding contrast and a physical ramp has no overshoot',()=>{
 assert.equal(grayContrast(128,128),1);
 assert.equal(grayContrast(24,128),grayContrast(128,24));
 assert.equal(grayContrast(128,24).toFixed(2),'4.50');
 assert.equal(grayContrast(128,235).toFixed(2),'3.31');
 assert.deepEqual(visionRamp(),[97,97,97,144,177,203,226,226,226]);
 assert.match(visionTrials.dither.run([2]).plot.caption,/黒点 2、白点 2/);
});

test('the composed comparison needs samples, numerical labels and the explanation',()=>{
 assert.equal(runVisionExhibit([]).plot,undefined);
 assert.equal(runVisionExhibit([0,2]).ok,false);
 assert.equal(runVisionExhibit([0,2,3,4]).ok,false);
 assert.equal(runVisionExhibit([0,0,2,3]).ok,false);
 const result=runVisionExhibit([3,2,0]);
 assert.equal(result.ok,true);
 assert.deepEqual(result.plot.backgrounds,[24,235]);
 assert.equal(result.plot.foreground,128);
 assert.match(result.plot.caption,/中央は両方128/);
});

test('signs retain both distinct states and shapes when the color is removed',()=>{
 assert.deepEqual(pathLabels('text').map(({name,state,shape})=>[name,state,shape]),[
  ['東の門','通行可','○'],['西の門','閉鎖','×'],
 ]);
 assert.deepEqual(pathLabels('color').map(({state,shape})=>[state,shape]),[['','●'],['','●']]);
 assert.match(visionTrials.flat.run([2]).lines[0],/手前の鉢、石の橋、東の門/);
});

test('every stage tests a valid result and disallows an extra option',()=>{
 const {scenarios}=newEntrances['garden-vision-access'];
 assert.equal(scenarios.length,9);
 for(const {operationTrial,answer} of scenarios){
  const id=operationTrial.replace('git-vision-','');
  if(id==='exhibit'){
   assert.deepEqual(answer,exhibitAnswer);
   continue;
  }
  const stage=visionTrials[id];
  assert.deepEqual(answer,[stage.answer]);
  assert.deepEqual([0,1,2].filter(option=>stage.run([option]).ok),[stage.answer]);
  assert.equal(stage.run([]).ok,false);
  assert.equal(stage.run([0,1]).ok,false);
 }
});
