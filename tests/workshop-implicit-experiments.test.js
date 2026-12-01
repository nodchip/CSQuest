import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const solids='workshop-classify-points-by-signed-distance-and-combine-solid-shapes';
const representations='workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation';
const mesh='workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border';
const trial=(id,stage,...actions)=>replayWorkshopExperiment(id,stage,[...actions,'run']);
const read=result=>Object.fromEntries(result.readings);

test('Shape combinations preserve the intended interior and adding fields can lose it',()=>{
  assert.equal(read(trial(solids,0,'point:2'))['表までの目盛り'],0);
  const union=read(trial(solids,1,'method:union'));
  const intersection=read(trial(solids,1,'method:intersect'));
  const subtract=read(trial(solids,1,'method:subtract'));
  assert.deepEqual([union['右の印'],intersection['右の印'],subtract['右の印']],['内側','外側','外側']);
  assert.equal(subtract['左の印'],'内側');
  assert.equal(read(trial(solids,2,'rule:sum'))['残る場所か'],'残らない');
  assert.equal(read(trial(solids,2,'rule:minimum'))['残る場所か'],'残る');
});

test('The same height relation can hold outside a bounded surface',()=>{
  const inside=read(trial(representations,1,'u:0.5','v:0.25'));
  const outside=read(trial(representations,1,'u:1','v:2'));
  assert.equal(inside['選んだ点'],'（0.5、0.25、0.125）');
  assert.equal(outside['高さの決まり'],'合う');
  assert.equal(outside['板の範囲'],'外側');
  assert.ok(read(trial(representations,2,'interval:early'))['二点を結ぶ長さ']<
    read(trial(representations,2,'interval:late'))['二点を結ぶ長さ']);
});

test('The mesh uses sign-changing edges and shared boundary points and can hold the rim fixed',()=>{
  assert.equal(read(trial(mesh,0,'edge:first'))['円の中に別の点が入る三角形'],0);
  assert.equal(read(trial(mesh,0,'edge:second'))['円の中に別の点が入る三角形'],2);
  assert.equal(read(trial(mesh,1,'marks:1'))['張った三角形'],1);
  assert.equal(read(trial(mesh,1,'marks:3'))['張った三角形'],2);
  assert.equal(read(trial(mesh,1,'marks:15'))['張った三角形'],0);
  assert.equal(read(trial(mesh,2,'join:same'))['記した点'],4);
  const smooth=read(trial(mesh,3,'hold:yes','amount:0.5'));
  assert.equal(smooth['中央の高さ'],2);
  assert.equal(smooth['縁の三点の高さ'],'0、1、2');
  assert.notEqual(read(trial(mesh,3,'hold:no','amount:0.5'))['縁の三点の高さ'],smooth['縁の三点の高さ']);
});
