import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('an experiment keeps each condition in its own group when replaying a saved choice', () => {
  const result = replayWorkshopExperiment('workshop-token-rules', 1, ['run', 'rule:whole', 'run']);
  assert.deepEqual(result.groups.map(group => group.label), ['数字の読み方', '読む巻物']);
  assert.deepEqual(result.groups.map(group => group.options.filter(option => option.selected).map(option => option.action)),
    [['rule:whole'], ['text:same']]);
  assert.deepEqual(result.history, ['run', 'rule:whole', 'run']);
  assert.ok(result.observations.at(-1).includes('数の札 12'));
  assert.equal(result.done, false);
  assert.equal(replayWorkshopExperiment('workshop-token-rules', 0, []).groups, undefined);
});

test('custom experiments keep the selected component or wire in its own group', () => {
  const adder = replayWorkshopExperiment('workshop-sum-and-carry-gates', 3, ['p:XOR']);
  assert.equal(adder.groups.length, 5);
  assert.equal(adder.groups[0].options.find(option => option.selected).action, 'p:XOR');
  assert.equal(adder.groups[1].options.find(option => option.selected).action, 'sum:OR');

  const lamps = replayWorkshopExperiment('workshop-share-the-load-without-wasting-power', 0, ['0:left']);
  assert.equal(lamps.groups.length, 4);
  assert.equal(lamps.groups[0].options.find(option => option.selected).action, '0:left');
  assert.equal(lamps.groups[1].options.find(option => option.selected).action, '1:direct');
});
