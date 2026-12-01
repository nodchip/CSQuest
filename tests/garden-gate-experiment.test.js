import assert from 'node:assert/strict';
import test from 'node:test';
import { observeGardenGate, readGardenGateTrials } from '../src/garden-gate-experiment.js';

test('each lamp setting operates the gate under both rules', () => {
  assert.deepEqual([0, 1, 2, 3].map(setting => observeGardenGate(0, setting).open), [false, false, false, true]);
  assert.deepEqual([0, 1, 2, 3].map(setting => observeGardenGate(1, setting).open), [false, true, true, true]);
  assert.equal(observeGardenGate(1, 3).lamps, '赤と青が点灯');
});

test('restored trials keep the order of observations and reject invalid settings', () => {
  assert.deepEqual(readGardenGateTrials(0, [3, 0, 1]).map(result => result.setting), [3, 0, 1]);
  assert.deepEqual(readGardenGateTrials(1, [0, 0, 1]), []);
  assert.deepEqual(readGardenGateTrials(1, [4]), []);
  assert.deepEqual(readGardenGateTrials(0, {}), []);
});
