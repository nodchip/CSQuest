import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const shape = 'workshop-build-two-dimensional-shapes-from-points-and-curve-controls';
const transforms = 'workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions';
const surface = 'workshop-build-a-small-surface-from-real-laser-scan-points';
const trial = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const read = result => Object.fromEntries(result.readings);

test('Pulling the curve moves its midpoint, and more segments reduce the vertical approximation error',()=>{
  assert.equal(read(trial(shape,0,'height:4'))['真ん中の位置'],'（2、2）');
  const border=trial(shape,1,'brush:edges'), fill=trial(shape,1,'brush:fill');
  assert.equal(read(border)['塗った広さ'],0);
  assert.equal(read(fill)['塗った広さ'],6);
  assert.notDeepEqual(border.picture.pixels,fill.picture.pixels);
  const error = n=>read(trial(shape,2,'segments:'+n))['直線の途中で一番ずれる高さ'];
  assert.ok(error(8)<error(4)&&error(4)<error(2));
});

test('Rotation and translation do not commute, and translation changes a position only',()=>{
  assert.equal(read(trial(transforms,0,'order:turn'))['最初の角が着く場所'],'（1、5）');
  assert.equal(read(trial(transforms,0,'order:carry'))['最初の角が着く場所'],'（-6、4）');
  const transformsOf = (mark,carry)=>read(trial(transforms,2,'mark:'+mark,'carry:'+carry))['回したあとの目盛り'];
  assert.notEqual(transformsOf('point','still'),transformsOf('point','move'));
  assert.equal(transformsOf('arrow','still'),transformsOf('arrow','move'));
});

test('Registering the two scan sheets preserves shared points and retains measured depth after triangulation',()=>{
  assert.equal(read(trial(surface,0,'scan:raw'))['区別された点'],16);
  const aligned=read(trial(surface,0,'scan:aligned'));
  assert.equal(aligned['区別された点'],12);
  assert.equal(aligned['二枚で重なった点'],4);
  const flat=trial(surface,1,'mesh:flat'), depth=trial(surface,1,'mesh:depth');
  assert.equal(read(flat)['結んだ三角形'],15);
  assert.equal(read(depth)['結んだ三角形'],15);
  assert.equal(read(flat)['描いた奥行きの差'],0);
  assert.equal(read(depth)['描いた奥行きの差'],3.307);
  assert.notDeepEqual(flat.picture.pixels,depth.picture.pixels);
  assert.equal(read(trial(surface,2,'layer:depth'))['裏の面'],'測った点なし');
});
