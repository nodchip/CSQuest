import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const texture = 'workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance';
const crates = 'workshop-skip-only-objects-hidden-by-every-depth-in-a-tile';
const stereo = 'workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights';
const tryScene = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const view = result => Object.fromEntries(result.readings);

test('Blending neighboring samples and averaged levels changes the rendered result', () => {
  assert.equal(view(tryScene(texture,0,'method:blend','spot:corner'))['印の明るさ'],.375);
  assert.equal(view(tryScene(texture,0,'method:blend','spot:other'))['印の明るさ'],.625);
  const first = tryScene(texture,1,'method:nearest','shift:0').picture.pixels;
  assert.notDeepEqual(tryScene(texture,1,'method:nearest','shift:1').picture.pixels,first);
  assert.deepEqual(tryScene(texture,1,'method:blend','shift:0').picture.pixels,
    tryScene(texture,1,'method:blend','shift:1').picture.pixels);
  assert.equal(view(tryScene(texture,2,'method:fade','distance:1'))['布の明るさ'],.7);
});

test('A foreground opening prevents culling at the parent but not in a covered tile', () => {
  assert.equal(view(tryScene(crates,0,'object:box'))['描く必要があるか'],'すべて隠れる');
  assert.equal(view(tryScene(crates,0,'object:plaque'))['左からの結果'],'隠れる、見える、隠れる、隠れる');
  assert.equal(view(tryScene(crates,1,'scope:parent','opening:yes'))['遠くの荷物'],'見えるかもしれない');
  assert.equal(view(tryScene(crates,1,'scope:child','opening:yes'))['遠くの荷物'],'描かなくてよい');
});

test('Eye separation, cross-assignment and identical images change disparity', () => {
  assert.equal(view(tryScene(stereo,0,'gap:6'))['手前のずれ'],12);
  assert.equal(view(tryScene(stereo,0,'gap:6'))['奥のずれ'],4);
  assert.equal(view(tryScene(stereo,0,'gap:0'))['奥のずれ'],0);
  const crossed = tryScene(stereo,1,'show:reverse');
  assert.equal(view(crossed)['手前の灯りのずれ'],-12);
  assert.notDeepEqual(crossed.picture.pixels,tryScene(stereo,1,'show:normal').picture.pixels);
  const mixed = tryScene(stereo,1,'show:mixed');
  assert.equal(view(mixed)['手前の灯りのずれ'],0);
  const {width, height, pixels} = mixed.picture;
  const firstRow = pixels.slice(0,width * 4);
  assert.equal(firstRow.filter((channel,i) => i%4 === 0 && channel === 249).length,18);
  assert.deepEqual(firstRow,pixels.slice(width * (height - 1) * 4));
});
