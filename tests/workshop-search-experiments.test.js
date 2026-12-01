import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const archive = 'workshop-show-how-the-archive-solves-search-sort-and-route-tasks';
const merge = 'workshop-sort-two-small-piles-before-joining-the-whole-row';
const books = 'workshop-count-the-search-when-some-orders-are-missing';
const observe = (id, stage, ...actions) => replayWorkshopExperiment(id, stage, [...actions,'run']);
const readings = result => Object.fromEntries(result.readings);

test('Halving a disordered shelf can miss a present card', () => {
  const conditions = ['shelf:mixed','method:middle'];
  assert.equal(readings(observe(archive, 0, ...conditions))['「1」の札'], '見つからなかった');
  assert.equal(readings(observe(archive, 0, ...conditions,'shelf:sorted'))['「1」の札'], '見つかった');
  assert.equal(readings(observe(archive, 0,'shelf:tree','method:near'))['調べた札'], '5 → 3 → 8 → 2 → 1');
  assert.equal(readings(observe(archive, 0,'shelf:tree','method:deep'))['調べた札'], '5 → 3 → 2 → 1');

  const fast = readings(observe(archive, 2,'square:use'));
  const cheap = readings(observe(archive, 2,'well:use','square:use','direct:skip'));
  assert.equal(fast['市場までの最短時間'], '2刻');
  assert.equal(fast['整備費'], 4);
  assert.equal(cheap['市場までの最短時間'], '3刻');
  assert.equal(cheap['整備費'], 3);
});

test('Merging by hand requires comparing both heads until a pile runs out', () => {
  const wrong = replayWorkshopExperiment(merge, 1, ['left']);
  assert.match(wrong.observations.at(-1), /小さい「1」/);
  assert.equal(readings(wrong)['中央の列'], 'なし');
  const actions = ['right','left','left','right','left','right','left'];
  assert.equal(replayWorkshopExperiment(merge, 1, actions).done, false);
  const finished = replayWorkshopExperiment(merge, 1, [...actions,'right']);
  assert.equal(finished.done, true);
  assert.equal(readings(finished)['中央の列'], '1、2、3、4、5、6、7、8');
  assert.equal(readings(observe(archive, 1,'method:merge','tie:left'))['「2」の札の順番'], '赤 → 青');
  assert.equal(readings(observe(archive, 1,'method:merge','tie:right'))['「2」の札の順番'], '青 → 赤');
});

test('Missing orders change the mean and keep the worst case at eight comparisons', () => {
  const a = ['missing:0','run','missing:8'];
  const mix = observe(books,2,...a);
  assert.equal(readings(mix)['全体の比較回数'], 172);
  assert.equal(readings(mix)['一件あたりの平均'], 5.375);
  assert.equal(mix.done, false);
  const more = observe(books,2,...a,'run','missing:16');
  assert.equal(readings(more)['一件あたりの平均'], 6.25);
  assert.equal(readings(more)['最も多く比較した回数'], 8);
  assert.equal(more.done, true);
});
