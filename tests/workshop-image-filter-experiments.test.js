import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const cloth='workshop-label-the-patches-of-a-cloth-and-measure-their-shapes';
const emblems='workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters';
const stone='workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening';
const trial=(id,stage,...actions)=>replayWorkshopExperiment(id,stage,[...actions,'run']);
const read=result=>Object.fromEntries(result.readings);

test('Diagonal contact combines cloth motifs without sharing an edge',()=>{
  assert.equal(read(trial(cloth,0,'mode:four'))['模様の数'],3);
  assert.equal(read(trial(cloth,0,'mode:eight'))['模様の数'],2);
  const metrics=read(trial(cloth,1,'mode:eight'));
  assert.deepEqual([metrics['糸の数'],metrics['外周の辺'],metrics['中心の位置']],[5,12,'（0.8、0.8）']);
});

test('Filter order can erase a motif with a hole, and the square reaches diagonally',()=>{
  assert.equal(read(trial(emblems,0,'pattern:hole','order:open'))['色が残った場所'],0);
  assert.equal(read(trial(emblems,0,'pattern:hole','order:close'))['中央'],'色がある');
  const mask=(shape,action)=>read(trial(emblems,1,'shape:'+shape,'action:'+action));
  assert.equal(mask('cross','dilate')['元の紋章に斜めに触れる場所'],'空白');
  assert.equal(mask('square','dilate')['元の紋章に斜めに触れる場所'],'色がある');
  assert.equal(mask('cross','erode')['色が残った場所'],1);
  assert.equal(mask('square','erode')['色が残った場所'],0);
});

test('Asymmetric filters reverse sign, separable blur matches the whole picture and sharpening increases a speck',()=>{
  const straight=read(trial(stone,0,'window:skew','direction:straight'));
  const flipped=read(trial(stone,0,'window:skew','direction:flipped'));
  assert.equal(straight['窓で読んだ値'],-flipped['窓で読んだ値']);
  const gaussian=trial(stone,1,'mode:gaussian'),passes=trial(stone,1,'mode:passes');
  assert.deepEqual(gaussian.picture.pixels,passes.picture.pixels);
  assert.equal(read(gaussian)['真ん中の明るさ'],16);
  assert.equal(read(trial(stone,2,'pattern:dot','apply:on'))['真ん中の明るさ'],24);
});
