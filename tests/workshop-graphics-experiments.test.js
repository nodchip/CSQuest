import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const hue = 'workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample';
const ball = 'workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline';
const shadow = 'workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow';
const tryScene = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const view = result => Object.fromEntries(result.readings);
const pixel = (picture,x,y=0) => Array.from(picture.pixels.slice((y*picture.width+x)*4,(y*picture.width+x)*4+4));

test('A hue turn repaints the colored samples and leaves gray unchanged', () => {
  const base = tryScene(hue,0,'angle:0').picture;
  const turned = tryScene(hue,0,'angle:120').picture;
  assert.deepEqual(pixel(base,0),[255,0,0,255]);
  assert.deepEqual(pixel(turned,0),[0,255,0,255]);
  assert.deepEqual(pixel(turned,72),pixel(base,72));
  assert.equal(view(tryScene(hue,1,'angle:240'))['二番の色が向く角度'],'60度');
  assert.equal(replayWorkshopExperiment(hue,0,['angle:120']).picture,undefined);
});

test('Thicker outlines draw more pixels and only a redrawn ball follows the moved light', () => {
  assert.equal(view(tryScene(ball,1,'width:0'))['輪郭の色を置いた点'],0);
  assert.ok(view(tryScene(ball,1,'width:4'))['輪郭の色を置いた点'] >
    view(tryScene(ball,1,'width:2'))['輪郭の色を置いた点']);
  const initial = tryScene(ball,2,'method:draw','side:left').picture;
  assert.deepEqual(tryScene(ball,2,'method:copy','side:right').picture.pixels,initial.pixels);
  assert.notDeepEqual(tryScene(ball,2,'method:draw','side:right').picture.pixels,initial.pixels);
});

test('Small bias corrects the false shadow before large bias erases the actual shadow', () => {
  const small = view(tryScene(shadow,1,'margin:10'));
  assert.equal(small['仕切り自体'],'明るいと判定');
  assert.equal(small['仕切りの後ろ'],'影と判定');
  assert.equal(view(tryScene(shadow,1,'margin:500'))['仕切りの後ろ'],'明るいと判定');
  const fine = tryScene(shadow,2,'detail:fine');
  const coarse = tryScene(shadow,2,'detail:coarse');
  assert.notDeepEqual(pixel(fine.picture,24),pixel(coarse.picture,24));
  assert.equal(view(coarse)['左から二番目に細い柱の影が出たか'],'消えた');
});
