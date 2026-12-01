import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const copy = 'workshop-which-copy-should-we-read';
const valley = 'workshop-read-the-new-ledger-from-across-the-valley';
const view = experiment => Object.fromEntries(experiment.readings);

test('Required observations are derived from trials and survive replay', () => {
  const initial = replayWorkshopExperiment(valley,0,[]);
  assert.equal(initial.pending.length,3);
  const selection = replayWorkshopExperiment(valley,0,['route:closed']);
  assert.deepEqual(selection.pending,initial.pending);
  const once = replayWorkshopExperiment(valley,0,['route:closed','run','run']);
  assert.equal(once.pending.length,2);
  assert.match(once.pending.join(' '),/通れる/);
  assert.match(once.pending.join(' '),/手元の控え/);
  const done = replayWorkshopExperiment(valley,0,[...once.history,'read:copy','run','route:open','read:archive','run']);
  assert.deepEqual(done.pending,[]);
  assert.equal(done.done,true);
});

test('A copy stays on its open version until it is opened again', () => {
  const stale = replayWorkshopExperiment(valley,1,['read','write','read','close','read']);
  assert.match(stale.observations.at(-1),/第1版/);
  assert.equal(stale.done,false);
  const fresh = replayWorkshopExperiment(valley,1,[...stale.history,'reopen','read']);
  assert.match(fresh.observations.at(-1),/第2版/);
  assert.equal(fresh.done,true);
});

test('Invalidating a cached value and requesting a newer snapshot are separate operations', () => {
  const newCache = view(replayWorkshopExperiment(copy,0,['update:write','run']));
  assert.equal(newCache['東の台にあった控え'],'使えなくなった');
  assert.equal(newCache['東の台が読み直した数字'],7);
  assert.equal(view(replayWorkshopExperiment(copy,2,['read:same','run']))['開いて読む数字'],6);
  assert.equal(view(replayWorkshopExperiment(copy,2,['read:again','run']))['開いて読む数字'],7);
});
