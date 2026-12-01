import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const fast = 'workshop-fit-the-busy-ledgers-in-fast-memory';
const pages = 'workshop-finish-the-table-with-fewer-page-loads';
const space = 'workshop-make-room-for-the-next-ledger';
const view = result => Object.fromEntries(result.readings);
const run = (id,stage,...actions) => view(replayWorkshopExperiment(id,stage,[...actions,'run']));

test('Shelf distance changes which table size minimizes the average', () => {
  assert.equal(run(fast,1,'size:middle','distance:near')['一回あたりの平均'],'6.4刻');
  assert.equal(run(fast,1,'size:large','distance:near')['一回あたりの平均'],'8.48刻');
  assert.equal(run(fast,1,'size:middle','distance:far')['一回あたりの平均'],'12刻');
  assert.equal(run(fast,1,'size:large','distance:far')['一回あたりの平均'],'9.6刻');
});

test('The number of page loads changes while the total stays the same', () => {
  assert.equal(run(pages,1,'frames:3','rule:fifo')['取り寄せた回数'],9);
  assert.equal(run(pages,1,'frames:4','rule:fifo')['取り寄せた回数'],10);
  const rows = run(pages,3,'mode:rows');
  const columns = run(pages,3,'mode:columns');
  assert.equal(rows['数字の合計'],136);
  assert.equal(rows['数字の合計'],columns['数字の合計']);
  assert.equal(rows['取り寄せた回数'],4);
  assert.equal(columns['取り寄せた回数'],16);
});

test('The free list rejects a return twice and reuses a returned slot', () => {
  const moved = run(space,1,'move:join');
  assert.equal(moved['空きの合計'],5);
  assert.equal(moved['三つ続く空き'],'ある');
  const actions = ['take','give','give'];
  const duplicate = replayWorkshopExperiment(space,2,actions);
  assert.match(duplicate.observations.at(-1),/もう返してあります/);
  assert.equal(view(duplicate)['ひもに並ぶ空き棚'],'0 → 2 → 3 → 5 → 6');
  assert.equal(duplicate.done,false);
  const reused = replayWorkshopExperiment(space,2,[...actions,'take']);
  assert.equal(reused.done,true);
  assert.equal(view(reused)['ひもに並ぶ空き棚'],'2 → 3 → 5 → 6');
});
