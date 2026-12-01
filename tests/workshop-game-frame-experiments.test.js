import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const benches = 'workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path';
const pipeline = 'workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading';
const grid = 'workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid';
const read = (id,stage,...actions) => Object.fromEntries(replayWorkshopExperiment(id,stage,[...actions,'run']).readings);

test('Dividing work reduces drawing time, but a faster fill cannot remove transfer waits', () => {
  assert.equal(read(benches,0,'rules:near','paint:near')['絵ができるまでの時間'],15);
  assert.equal(read(benches,0,'rules:near','paint:team')['絵ができるまでの時間'],9);
  assert.equal(read(benches,0,'rules:team','paint:team')['絵ができるまでの時間'],17);
  assert.equal(read(benches,1,'color:many','store:repeated')['最後の絵を出すまでの時間'],14);
  assert.equal(read(benches,1,'color:few','store:repeated')['最後の絵を出すまでの時間'],14);
  assert.equal(read(benches,1,'color:few','store:near')['最後の絵を出すまでの時間'],6);
});

test('Updating the model after placing geometry draws a stale position, while tiling preserves the picture', () => {
  const stale = read(pipeline,0,'first:shape','second:move','third:cover','fourth:paint');
  const current = read(pipeline,0,'first:move','second:shape','third:cover','fourth:paint');
  assert.equal(stale['珠がある位置'],current['珠がある位置']);
  assert.equal(stale['絵に塗った目盛り'],'0、1、2');
  assert.equal(current['絵に塗った目盛り'],'1、2、3');
  const direct = read(pipeline,1,'draw:direct');
  const tile = read(pipeline,1,'draw:tile');
  assert.equal(direct['左から右へ描かれた色'],tile['左から右へ描かれた色']);
  assert.equal(direct['板へ書いた回数']-tile['板へ書いた回数'],2);
});

test('Fixed simulation steps preserve state and covering every occupied bucket preserves collisions', () => {
  assert.equal(read(grid,0,'pace:4','clock:fixed')['最後の位置'],read(grid,0,'pace:8','clock:fixed')['最後の位置']);
  assert.notEqual(read(grid,0,'pace:4','clock:frame')['最後の位置'],read(grid,0,'pace:8','clock:frame')['最後の位置']);
  const every = read(grid,1,'arrangement:edge','filter:all');
  const left = read(grid,1,'arrangement:edge','filter:left');
  const cover = read(grid,1,'arrangement:edge','filter:cover');
  assert.equal(cover['重なった札の番号'],every['重なった札の番号']);
  assert.equal(left['重なった組'],every['重なった組']-1);
  assert.equal(cover['詳しく調べた組'],10);
  assert.equal(every['詳しく調べた組'],28);
  assert.equal(read(grid,2,'response:keep','visible:one')['処理のあとに残る重なり'],1);
  assert.equal(read(grid,2,'response:separate','visible:one')['処理のあとに残る重なり'],0);
});
