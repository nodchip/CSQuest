import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const window = 'workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window';
const ray = 'workshop-find-the-first-ray-hit-and-compare-rendering-directions';
const glass = 'workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament';
const trial = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const read = result => Object.fromEntries(result.readings);

test('The lamp follows the arm and frame clipping is done after moving the model', () => {
  const horizontal = read(trial(window,0,'base:3','arm:flat'));
  const vertical = read(trial(window,0,'base:3','arm:up'));
  assert.equal(horizontal['旗の位置'],vertical['旗の位置']);
  assert.notEqual(horizontal['灯の位置'],vertical['灯の位置']);
  assert.equal(read(trial(window,1,'line:above'))['描かれた線'],'なし');
  assert.equal(read(trial(window,1,'line:diagonal'))['描かれた線'],'（0、0.5） から （4、2.5）');
  assert.equal(read(trial(window,2,'method:move'))['窓の外にはみ出す端'],0);
  assert.equal(read(trial(window,2,'method:cut'))['窓の外にはみ出す端'],1);
});

test('The positive nearest hit agrees with the depth buffer and indirect samples change the light', () => {
  assert.equal(read(trial(ray,0,'setup:both'))['窓から板までの距離'],2);
  assert.equal(read(trial(ray,0,'setup:far'))['窓から板までの距離'],5);
  const raster = trial(ray,2,'way:raster');
  const traced = trial(ray,2,'way:ray');
  const indirect = trial(ray,2,'way:paths','hops:8');
  assert.deepEqual(raster.picture.pixels,traced.picture.pixels);
  assert.notDeepEqual(indirect.picture.pixels,traced.picture.pixels);
  assert.equal(read(indirect)['遠い板に壁から届く光の見積もり'],.75);
});

test('Surface finish spreads the highlight and total internal reflection depends on the incident angle', () => {
  const smooth = read(trial(glass,1,'finish:smooth'))['左・正面・右へ返る光'].split('、').map(Number);
  const rough = read(trial(glass,1,'finish:rough'))['左・正面・右へ返る光'].split('、').map(Number);
  assert.ok(rough[0] > smooth[0] && rough[1] < smooth[1]);
  assert.equal(read(trial(glass,2,'direction:enter','angle:steep'))['境目を抜ける光'],'30度');
  assert.equal(read(trial(glass,2,'direction:leave','angle:steep'))['跳ね返る光の割合'],'100%');
  assert.equal(read(trial(glass,2,'direction:leave','angle:gentle'))['境目を抜ける光'],'48.59度');
});
