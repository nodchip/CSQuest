import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const volume='workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy';
const growth='workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system';
const trial=(id,stage,...actions)=>replayWorkshopExperiment(id,stage,[...actions,'run']);
const read=result=>Object.fromEntries(result.readings);

test('Interpolation distinguishes measurements, voxel values and missing endpoints',()=>{
  const sample=(representation,x)=>read(trial(volume,0,'model:'+representation,'probe:'+x));
  assert.equal(sample('points',.5)['この場所で読めた値'],'なし');
  assert.equal(sample('cubes',.5)['この場所で読めた値'],4);
  assert.equal(sample('interpolated',.5)['この場所で読めた値'],3);
  assert.equal(sample('interpolated',1.5)['この場所で読めた値'],'なし');
  assert.equal(read(trial(volume,1,'box:empty'))['開けた箱の測り跡'],0);
});

test('Sparse boxes reduce storage only when the skipped values outweigh the index',()=>{
  const totals=(pattern)=>['full','sparse'].map(mode=>
    read(trial(volume,2,'pattern:'+pattern,'mode:'+mode))['値と札の合計']);
  assert.deepEqual(totals('clustered'),[64,21]);
  assert.deepEqual(totals('scattered'),[64,81]);
});

test('A Koch rewrite adds length and a restored branch preserves the next trunk position',()=>{
  const road=read(trial(growth,0,'level:2'));
  assert.equal(road['線の本数'],16);
  assert.equal(road['元の道を1とした道の長さ'],1.778);
  const lost=trial(growth,1,'remember:no'),restored=trial(growth,1,'remember:yes');
  assert.notEqual(read(lost)['二本目の幹を始めた場所'],'（0、1）');
  assert.equal(read(restored)['二本目の幹を始めた場所'],'（0、1）');
  assert.notDeepEqual(lost.picture.pixels,restored.picture.pixels);
  const tree=read(trial(growth,2,'level:2'));
  assert.deepEqual([tree['幹の線'],tree['枝に入って描いた線'],tree['線の合計']],[4,12,16]);
});
