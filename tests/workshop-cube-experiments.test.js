import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const light = 'workshop-trace-light-through-emission-reflection-and-scattering';
const cube = 'workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model';
const model = 'workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it';
const trial = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const read = result => Object.fromEntries(result.readings);

test('A wall returns incoming light and increasing area does not change incident light per unit', () => {
  assert.equal(read(trial(light,0,'room:mirror','shutter:open'))['壁から届いた光'],4);
  assert.equal(read(trial(light,0,'room:mirror','shutter:closed'))['壁から届いた光'],0);
  assert.equal(read(trial(light,0,'room:mist','shutter:open'))['霧から届いた光'],2);
  const small = read(trial(light,2,'area:1','spread:0.5'));
  const big = read(trial(light,2,'area:3','spread:0.5'));
  assert.equal(big['板の一目盛りに届く光'],small['板の一目盛りに届く光']);
  assert.equal(big['板全体に届く光'],3*small['板全体に届く光']);
});

test('Rotation and depth change the cube pixels while keeping the same geometry', () => {
  const front=trial(cube,2,'angle:0','depth:on');
  const off=trial(cube,2,'angle:0','depth:off');
  const turned=trial(cube,2,'angle:45','depth:on');
  const center=({pixels,width,height})=>Array.from(pixels.subarray((width*(height/2)+width/2)*4)).slice(0,3);
  assert.deepEqual(center(front.picture),[255,115,31]);
  assert.deepEqual(center(off.picture),[46,102,242]);
  assert.deepEqual(center(turned.picture),[64,204,140]);
  assert.ok([front,off,turned].every(result=>read(result)['使い続けた点']===24));
  assert.equal(read(trial(cube,1,'part:faces'))['映した三角形'],0);
  assert.equal(read(trial(cube,1,'part:all'))['映した三角形'],12);
});

test('Only the connected faces are drawn and the portable renderer uses the same projection', () => {
  assert.equal(read(trial(model,0,'shape:face'))['結んだ三角形'],2);
  assert.equal(read(trial(model,0,'shape:solid'))['結んだ三角形'],12);
  const gpu=trial(model,1,'tool:gpu','angle:45');
  const portable=trial(model,1,'tool:paint','angle:45');
  assert.deepEqual(portable.picture.pixels,gpu.picture.pixels);
  assert.equal(typeof gpu.picture.readPixels,'function');
  assert.equal(portable.picture.readPixels,undefined);
  assert.equal(read(trial(model,1,'tool:empty'))['窓で見える絵'],'なし');
});
