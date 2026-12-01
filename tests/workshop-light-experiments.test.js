import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const light = 'workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees';
const photon = 'workshop-record-photon-hits-and-compare-two-gather-radii';
const ink = 'workshop-read-color-histograms-and-stretch-contrast-without-using-outliers';
const trial = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const read = trial => Object.fromEntries(trial.readings);

test('The sampling weights correct the mean only when contributing paths can be selected', () => {
  const unweighted = read(trial(light,1,'correction:no','seed:47'));
  const weighted = read(trial(light,1,'correction:yes','seed:47'));
  assert.equal(unweighted['道を選んだ回数'],weighted['道を選んだ回数']);
  assert.equal(unweighted['この数え方で何度も試したときの平均の目安'],4.25);
  assert.equal(weighted['この数え方で何度も試したときの平均の目安'],10);
  const incomplete = read(trial(light,2,'ways:omit','throws:64'));
  assert.equal(incomplete['白い道を調べた回数'],0);
  assert.equal(incomplete['この引き方で何度も試したときの平均の目安'],9);
});

test('Gathering across a larger area increases power but can decrease density', () => {
  const small = read(trial(photon,1,'radius:1'));
  const large = read(trial(photon,1,'radius:2'));
  assert.equal(small['集めた光の量'],3);
  assert.equal(large['集めた光の量'],5);
  assert.ok(small['一面あたりの光']>large['一面あたりの光']);
  assert.equal(read(trial(photon,2,'radius:2','pattern:dense'))['右で集めた印'],8);
});

test('The same channel counts can hide different pairings, and trimming changes midtones', () => {
  const first = trial(ink,0,'sample:first','count:separate');
  const second = trial(ink,0,'sample:second','count:separate');
  assert.equal(read(first)['赤の数'],read(second)['赤の数']);
  assert.equal(read(first)['緑の数'],read(second)['緑の数']);
  assert.notDeepEqual(first.picture.pixels,second.picture.pixels);
  assert.notEqual(read(trial(ink,0,'sample:first','count:together'))['赤と緑の組'],
    read(trial(ink,0,'sample:second','count:together'))['赤と緑の組']);
  assert.equal(read(trial(ink,1,'scale:trim'))['中ほどの点'],127.5);
});
