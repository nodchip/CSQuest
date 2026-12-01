import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const cistern = (stage, actions) => replayWorkshopExperiment('workshop-cistern-views', stage, actions);
const counter = (stage, actions) => replayWorkshopExperiment('workshop-shared-counter', stage, actions);

test('the cistern responds to current water level and the order of actions', () => {
  assert.equal(cistern(0, ['pour']).done, true);
  assert.deepEqual(cistern(1, ['pour', 'pour', 'pour']).observations.map(text => text.slice(6)),
    ['空 → 半分。', '半分 → 満水。', '満水 → 満水。']);
  assert.equal(cistern(1, ['pour', 'pour']).done, false);
  assert.equal(cistern(1, ['pour', 'pour', 'pour']).done, true);
  assert.equal(cistern(2, ['pour', 'latch', 'pour']).done, false);
  assert.deepEqual(cistern(2, ['pour', 'latch', 'pour', 'latch']).readings.map(([, value]) => value), ['満水', '閉鎖を確認']);
  assert.equal(cistern(2, ['pour', 'latch', 'pour', 'latch']).done, true);
  assert.equal(cistern(3, ['release']).done, true);
  assert.deepEqual(cistern(3, ['release']).readings, cistern(3, []).readings);
  assert.deepEqual(cistern(3, ['pour']).history, []);
});

test('the same work has different outcomes under different schedules', () => {
  const lost = ['A:read', 'B:read', 'A:write', 'B:write'];
  const serial = ['A:read', 'A:write', 'B:read', 'B:write'];
  const atomic = ['A:add', 'B:add'];
  assert.equal(counter(0, lost).done, true);
  assert.equal(counter(0, serial).done, false);
  assert.equal(counter(0, serial).readings[0][1], 2);
  assert.equal(counter(1, atomic).done, true);
  assert.equal(counter(3, ['clear', ...atomic]).done, false);
  assert.equal(counter(3, [...lost, 'clear', ...atomic]).done, true);
});

test('both workers must hold the same key throughout each update', () => {
  const locked = ['A:lock', 'A:read', 'B:lock', 'A:write', 'A:unlock', 'B:lock', 'B:read', 'B:write', 'B:unlock'];
  assert.equal(counter(2, locked).done, true);
  assert.equal(counter(2, locked.slice(0, -1)).done, false);
  assert.equal(counter(2, ['A:lock', 'A:read', 'B:lock', 'A:unlock', 'A:lock', ...locked.slice(3)]).done, false);
});
